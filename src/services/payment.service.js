const db = require('../config/database');
const paymentRepository = require('../repositories/payment.repository');
const sppBillRepository = require('../repositories/sppBill.repository');
const studentRepository = require('../repositories/student.repository');
const notificationRepository = require('../repositories/notification.repository');
const fonnteService = require('./fonnte.service');
const { generatePaymentNumber } = require('../utils/invoiceGenerator');

class PaymentService {
  async getPayments(query) {
    return paymentRepository.findAll(query);
  }

  async getPaymentById(id) {
    const payment = await paymentRepository.findById(id);
    if (!payment) {
      const err = new Error('Data pembayaran tidak ditemukan.');
      err.statusCode = 404;
      err.errorCode = 'NOT_FOUND';
      throw err;
    }
    return payment;
  }

  async createPayment({ spp_bill_id, amount, method = 'cash', paid_at = new Date(), notes, received_by }) {
    const connection = await db.getConnection();

    let createdPayment = null;
    let studentPhone = null;
    let notificationPayload = null;

    try {
      // 1. START TRANSACTION
      await connection.beginTransaction();

      // 2. Lock and retrieve the SPP Bill
      const bill = await sppBillRepository.findByIdForUpdate(spp_bill_id, connection);
      if (!bill) {
        const err = new Error('Tagihan SPP tidak ditemukan.');
        err.statusCode = 404;
        err.errorCode = 'BILL_NOT_FOUND';
        throw err;
      }

      if (bill.status === 'paid') {
        const err = new Error('Tagihan SPP ini sudah lunas. Tidak dapat menerima pembayaran lagi.');
        err.statusCode = 400;
        err.errorCode = 'BILL_ALREADY_PAID';
        throw err;
      }

      // 3. Calculate already paid amount
      const totalPaidSoFar = await paymentRepository.getTotalPaidByBillId(spp_bill_id, connection);
      const remainingAmount = Number(bill.amount) - totalPaidSoFar;
      const paymentAmount = Number(amount);

      if (paymentAmount > remainingAmount) {
        const err = new Error(
          `Nominal pembayaran (Rp ${paymentAmount.toLocaleString('id-ID')}) melebihi sisa tagihan (Rp ${remainingAmount.toLocaleString('id-ID')}).`
        );
        err.statusCode = 400;
        err.errorCode = 'PAYMENT_EXCEEDS_REMAINING';
        throw err;
      }

      // 4. Generate unique payment number for current month
      const paymentDate = new Date(paid_at);
      const monthlyCount = await paymentRepository.getMonthlyPaymentCount(
        paymentDate.getFullYear(),
        paymentDate.getMonth() + 1,
        connection
      );
      const paymentNumber = generatePaymentNumber(monthlyCount + 1, paymentDate);

      // 5. Insert Payment
      createdPayment = await paymentRepository.create({
        spp_bill_id,
        student_id: bill.student_id,
        payment_number: paymentNumber,
        amount: paymentAmount,
        paid_at: paymentDate,
        method,
        received_by: received_by || null,
        notes: notes || null
      }, connection);

      // 6. Update SPP Bill Status
      const newTotalPaid = totalPaidSoFar + paymentAmount;
      const newStatus = newTotalPaid >= Number(bill.amount) ? 'paid' : 'partial';

      await sppBillRepository.updateStatus(spp_bill_id, newStatus, connection);

      // 7. Get student information for notification
      const [studentRows] = await connection.execute(
        `SELECT id, nis, name, class, phone FROM students WHERE id = ? LIMIT 1`,
        [bill.student_id]
      );
      const student = studentRows[0];
      studentPhone = student ? student.phone : null;

      // 8. Prepare WhatsApp notification log
      if (student && student.phone) {
        const isPaidOff = newStatus === 'paid';
        const newRemaining = Number(bill.amount) - newTotalPaid;

        const message = fonnteService.buildPaymentReceiptMessage({
          studentName: student.name,
          nis: student.nis,
          className: student.class,
          billMonth: bill.billing_month,
          amount: paymentAmount,
          paymentNumber: paymentNumber,
          paidAt: paymentDate.toLocaleString('id-ID'),
          remainingAmount: newRemaining,
          isPaidOff
        });

        // Insert pending notification in transaction
        await connection.execute(
          `INSERT INTO whatsapp_notifications (student_id, payment_id, phone_number, message, status) VALUES (?, ?, ?, ?, ?)`,
          [student.id, createdPayment.id, student.phone, message, 'pending']
        );

        notificationPayload = {
          studentId: student.id,
          paymentId: createdPayment.id,
          phone: student.phone,
          message
        };
      }

      // 9. COMMIT TRANSACTION
      await connection.commit();

    } catch (error) {
      // ROLLBACK ON ERROR
      await connection.rollback();
      throw error;
    } finally {
      // Return connection to pool
      connection.release();
    }

    // 10. Send WhatsApp asynchronously (Does not rollback DB if WA fails)
    if (notificationPayload && notificationPayload.phone) {
      fonnteService.sendMessage(notificationPayload.phone, notificationPayload.message)
        .then(async (result) => {
          if (result.success) {
            await db.execute(
              `UPDATE whatsapp_notifications SET status = 'sent', sent_at = NOW() WHERE payment_id = ?`,
              [notificationPayload.paymentId]
            );
          } else {
            await db.execute(
              `UPDATE whatsapp_notifications SET status = 'failed', error_message = ? WHERE payment_id = ?`,
              [result.error || 'Fonnte send failure', notificationPayload.paymentId]
            );
          }
        })
        .catch(async (err) => {
          await db.execute(
            `UPDATE whatsapp_notifications SET status = 'failed', error_message = ? WHERE payment_id = ?`,
            [err.message, notificationPayload.paymentId]
          );
        });
    }

    // Return complete fresh payment data
    return this.getPaymentById(createdPayment.id);
  }
}

module.exports = new PaymentService();
