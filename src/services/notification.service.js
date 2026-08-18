const notificationRepository = require('../repositories/notification.repository');
const sppBillRepository = require('../repositories/sppBill.repository');
const fonnteService = require('./fonnte.service');

class NotificationService {
  async getNotifications(query) {
    return notificationRepository.findAll(query);
  }

  async getNotificationById(id) {
    const notif = await notificationRepository.findById(id);
    if (!notif) {
      const err = new Error('Log notifikasi tidak ditemukan.');
      err.statusCode = 404;
      err.errorCode = 'NOT_FOUND';
      throw err;
    }
    return notif;
  }

  async resendNotification(id) {
    const notif = await this.getNotificationById(id);

    const result = await fonnteService.sendMessage(notif.phone_number, notif.message);

    if (result.success) {
      await notificationRepository.updateStatus(id, {
        status: 'sent',
        sent_at: new Date(),
        error_message: null
      });
    } else {
      await notificationRepository.updateStatus(id, {
        status: 'failed',
        sent_at: null,
        error_message: result.error
      });
    }

    return notificationRepository.findById(id);
  }

  async sendSppReminder(sppBillId) {
    const bill = await sppBillRepository.findById(sppBillId);
    if (!bill) {
      const err = new Error('Tagihan SPP tidak ditemukan.');
      err.statusCode = 404;
      err.errorCode = 'NOT_FOUND';
      throw err;
    }

    if (bill.status === 'paid') {
      const err = new Error('Tagihan SPP ini sudah lunas.');
      err.statusCode = 400;
      err.errorCode = 'BILL_ALREADY_PAID';
      throw err;
    }

    if (!bill.student_phone) {
      const err = new Error('Siswa ini belum memiliki nomor telepon/WhatsApp.');
      err.statusCode = 400;
      err.errorCode = 'PHONE_NUMBER_NOT_FOUND';
      throw err;
    }

    const message = fonnteService.buildReminderMessage({
      studentName: bill.student_name,
      nis: bill.nis,
      className: bill.student_class,
      billMonth: bill.billing_month,
      amount: bill.amount,
      dueDate: bill.due_date,
      remainingAmount: bill.remaining_amount
    });

    // Create pending log
    const notif = await notificationRepository.create({
      student_id: bill.student_id,
      payment_id: null,
      phone_number: bill.student_phone,
      message: message,
      status: 'pending'
    });

    // Send async
    fonnteService.sendMessage(bill.student_phone, message)
      .then(async (res) => {
        if (res.success) {
          await notificationRepository.updateStatus(notif.id, {
            status: 'sent',
            sent_at: new Date(),
            error_message: null
          });
        } else {
          await notificationRepository.updateStatus(notif.id, {
            status: 'failed',
            sent_at: null,
            error_message: res.error
          });
        }
      })
      .catch(async (err) => {
        await notificationRepository.updateStatus(notif.id, {
          status: 'failed',
          sent_at: null,
          error_message: err.message
        });
      });

    return notif;
  }
}

module.exports = new NotificationService();
