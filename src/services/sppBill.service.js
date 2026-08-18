const sppBillRepository = require('../repositories/sppBill.repository');
const studentRepository = require('../repositories/student.repository');
const paymentRepository = require('../repositories/payment.repository');

class SppBillService {
  async getBills(query) {
    return sppBillRepository.findAll(query);
  }

  async getBillById(id) {
    const bill = await sppBillRepository.findById(id);
    if (!bill) {
      const err = new Error('Tagihan SPP tidak ditemukan.');
      err.statusCode = 404;
      err.errorCode = 'NOT_FOUND';
      throw err;
    }

    // Attach payments history
    const payments = await paymentRepository.findByBillId(id);
    bill.payment_history = payments;

    return bill;
  }

  async createBill(data) {
    // Check student existence
    const student = await studentRepository.findById(data.student_id);
    if (!student) {
      const err = new Error('Siswa tidak ditemukan.');
      err.statusCode = 404;
      err.errorCode = 'STUDENT_NOT_FOUND';
      throw err;
    }

    // Check duplicate bill for same student and month
    const existing = await sppBillRepository.findByStudentAndMonth(data.student_id, data.billing_month);
    if (existing) {
      const err = new Error(`Tagihan SPP untuk bulan ${data.billing_month} sudah dibuat untuk siswa ini.`);
      err.statusCode = 409;
      err.errorCode = 'DUPLICATE_BILL';
      throw err;
    }

    return sppBillRepository.create(data);
  }

  async generateMonthlyBills({ class: className, billing_month, amount, due_date, description }) {
    // Get active students
    const students = await studentRepository.findActiveByClass(className);

    if (!students || students.length === 0) {
      const err = new Error('Tidak ada siswa aktif yang ditemukan untuk kriteria ini.');
      err.statusCode = 404;
      err.errorCode = 'NO_STUDENTS_FOUND';
      throw err;
    }

    const bills = students.map((s) => ({
      student_id: s.id,
      billing_month,
      amount,
      due_date,
      status: 'unpaid',
      description: description || `SPP ${billing_month} – ${s.name} (${s.class})`
    }));

    const result = await sppBillRepository.bulkCreate(bills);

    return {
      total_active_students: students.length,
      bills_created: result.insertedCount,
      skipped_duplicate_or_failed: students.length - result.insertedCount
    };
  }

  async updateBill(id, data) {
    const bill = await this.getBillById(id);

    // If bill already has payments, restrict changing amount to less than already paid
    if (data.amount !== undefined && data.amount < bill.paid_amount) {
      const err = new Error(`Nominal tagihan tidak boleh lebih kecil dari jumlah yang sudah dibayar (${bill.paid_amount}).`);
      err.statusCode = 400;
      err.errorCode = 'AMOUNT_LESS_THAN_PAID';
      throw err;
    }

    return sppBillRepository.update(id, data);
  }

  async deleteBill(id) {
    const bill = await this.getBillById(id);

    if (bill.paid_amount > 0) {
      const err = new Error('Tagihan tidak dapat dihapus karena sudah memiliki riwayat transaksi pembayaran.');
      err.statusCode = 400;
      err.errorCode = 'BILL_HAS_PAYMENTS';
      throw err;
    }

    return sppBillRepository.delete(id);
  }
}

module.exports = new SppBillService();
