const db = require('../config/database');

class PaymentRepository {
  async getMonthlyPaymentCount(year, month, connection = null) {
    const executor = connection || db;
    // Format month as YYYY-MM
    const prefix = `${year}-${String(month).padStart(2, '0')}`;
    const sql = `
      SELECT COUNT(*) as count 
      FROM payments 
      WHERE DATE_FORMAT(paid_at, '%Y-%m') = ?
    `;
    const [rows] = await executor.execute(sql, [prefix]);
    return rows[0].count;
  }

  async getTotalPaidByBillId(sppBillId, connection = null) {
    const executor = connection || db;
    const sql = `
      SELECT COALESCE(SUM(amount), 0) as total_paid
      FROM payments
      WHERE spp_bill_id = ?
    `;
    const [rows] = await executor.execute(sql, [sppBillId]);
    return Number(rows[0].total_paid);
  }

  async create(data, connection = null) {
    const executor = connection || db;
    const sql = `
      INSERT INTO payments (
        spp_bill_id, student_id, payment_number, amount, paid_at, method, received_by, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await executor.execute(sql, [
      data.spp_bill_id,
      data.student_id,
      data.payment_number,
      data.amount,
      data.paid_at,
      data.method || 'cash',
      data.received_by || null,
      data.notes || null
    ]);
    return this.findById(result.insertId, connection);
  }

  async findById(id, connection = null) {
    const executor = connection || db;
    const sql = `
      SELECT 
        p.id,
        p.payment_number,
        p.amount,
        p.paid_at,
        p.method,
        p.notes,
        p.created_at,
        p.spp_bill_id,
        b.billing_month,
        b.amount as bill_amount,
        b.status as bill_status,
        p.student_id,
        s.nis as student_nis,
        s.name as student_name,
        s.class as student_class,
        s.phone as student_phone,
        p.received_by,
        u.name as received_by_name
      FROM payments p
      JOIN spp_bills b ON p.spp_bill_id = b.id
      JOIN students s ON p.student_id = s.id
      LEFT JOIN users u ON p.received_by = u.id
      WHERE p.id = ?
      LIMIT 1
    `;
    const [rows] = await executor.execute(sql, [id]);
    return rows[0] || null;
  }

  async findByPaymentNumber(paymentNumber) {
    const sql = `
      SELECT 
        p.id,
        p.payment_number,
        p.amount,
        p.paid_at,
        p.method,
        p.notes,
        p.created_at,
        p.spp_bill_id,
        b.billing_month,
        b.amount as bill_amount,
        b.status as bill_status,
        p.student_id,
        s.nis as student_nis,
        s.name as student_name,
        s.class as student_class,
        s.phone as student_phone,
        p.received_by,
        u.name as received_by_name
      FROM payments p
      JOIN spp_bills b ON p.spp_bill_id = b.id
      JOIN students s ON p.student_id = s.id
      LEFT JOIN users u ON p.received_by = u.id
      WHERE p.payment_number = ?
      LIMIT 1
    `;
    const [rows] = await db.execute(sql, [paymentNumber]);
    return rows[0] || null;
  }

  async findByBillId(sppBillId) {
    const sql = `
      SELECT 
        p.id,
        p.payment_number,
        p.amount,
        p.paid_at,
        p.method,
        p.notes,
        u.name as received_by_name
      FROM payments p
      LEFT JOIN users u ON p.received_by = u.id
      WHERE p.spp_bill_id = ?
      ORDER BY p.paid_at ASC
    `;
    const [rows] = await db.execute(sql, [sppBillId]);
    return rows;
  }

  async findAll({ page = 1, limit = 10, student_id, spp_bill_id, method, start_date, end_date, search }) {
    let sql = `
      SELECT 
        p.id,
        p.payment_number,
        p.amount,
        p.paid_at,
        p.method,
        p.notes,
        p.created_at,
        p.spp_bill_id,
        b.billing_month,
        p.student_id,
        s.nis as student_nis,
        s.name as student_name,
        s.class as student_class,
        p.received_by,
        u.name as received_by_name
      FROM payments p
      JOIN spp_bills b ON p.spp_bill_id = b.id
      JOIN students s ON p.student_id = s.id
      LEFT JOIN users u ON p.received_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (student_id) {
      sql += ` AND p.student_id = ?`;
      params.push(student_id);
    }
    if (spp_bill_id) {
      sql += ` AND p.spp_bill_id = ?`;
      params.push(spp_bill_id);
    }
    if (method) {
      sql += ` AND p.method = ?`;
      params.push(method);
    }
    if (start_date) {
      sql += ` AND DATE(p.paid_at) >= ?`;
      params.push(start_date);
    }
    if (end_date) {
      sql += ` AND DATE(p.paid_at) <= ?`;
      params.push(end_date);
    }
    if (search) {
      sql += ` AND (p.payment_number LIKE ? OR s.name LIKE ? OR s.nis LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Count
    const countSql = `SELECT COUNT(*) as total FROM (${sql}) as sub`;
    const [countRows] = await db.execute(countSql, params);
    const total = countRows[0].total;

    const limitNum = Math.max(1, parseInt(limit) || 10);
    const offsetNum = Math.max(0, (parseInt(page) - 1) * limitNum);

    sql += ` ORDER BY p.paid_at DESC LIMIT ${limitNum} OFFSET ${offsetNum}`;

    const [rows] = await db.execute(sql, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  }
}

module.exports = new PaymentRepository();
