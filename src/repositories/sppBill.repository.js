const db = require('../config/database');

class SppBillRepository {
  async findById(id, connection = null) {
    const executor = connection || db;
    const sql = `
      SELECT 
        b.id,
        b.student_id,
        s.nis,
        s.name as student_name,
        s.class as student_class,
        s.phone as student_phone,
        b.billing_month,
        b.amount,
        b.due_date,
        b.status,
        b.description,
        b.created_at,
        b.updated_at,
        COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.spp_bill_id = b.id), 0) as paid_amount,
        (b.amount - COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.spp_bill_id = b.id), 0)) as remaining_amount,
        CASE 
          WHEN b.status != 'paid' AND b.due_date < CURDATE() THEN 1 
          ELSE 0 
        END as is_overdue
      FROM spp_bills b
      JOIN students s ON b.student_id = s.id
      WHERE b.id = ?
      LIMIT 1
    `;
    const [rows] = await executor.execute(sql, [id]);
    return rows[0] || null;
  }

  async findByIdForUpdate(id, connection) {
    const sql = `
      SELECT *
      FROM spp_bills
      WHERE id = ?
      FOR UPDATE
    `;
    const [rows] = await connection.execute(sql, [id]);
    return rows[0] || null;
  }

  async findByStudentAndMonth(studentId, billingMonth) {
    const sql = `SELECT * FROM spp_bills WHERE student_id = ? AND billing_month = ? LIMIT 1`;
    const [rows] = await db.execute(sql, [studentId, billingMonth]);
    return rows[0] || null;
  }

  async create({ student_id, billing_month, amount, due_date, status = 'unpaid', description }) {
    const sql = `
      INSERT INTO spp_bills (student_id, billing_month, amount, due_date, status, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [
      student_id,
      billing_month,
      amount,
      due_date,
      status,
      description || null
    ]);
    return this.findById(result.insertId);
  }

  async bulkCreate(bills) {
    if (!bills || bills.length === 0) return { insertedCount: 0 };

    // Use INSERT IGNORE to skip existing (student_id, billing_month)
    const sql = `
      INSERT IGNORE INTO spp_bills (student_id, billing_month, amount, due_date, status, description)
      VALUES ?
    `;
    const values = bills.map(b => [
      b.student_id,
      b.billing_month,
      b.amount,
      b.due_date,
      b.status || 'unpaid',
      b.description || null
    ]);

    const [result] = await db.query(sql, [values]);
    return { insertedCount: result.affectedRows };
  }

  async findAll({ page = 1, limit = 10, student_id, class: className, status, billing_month, is_overdue }) {
    let sql = `
      SELECT 
        b.id,
        b.student_id,
        s.nis,
        s.name as student_name,
        s.class as student_class,
        b.billing_month,
        b.amount,
        b.due_date,
        b.status,
        b.description,
        b.created_at,
        b.updated_at,
        COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.spp_bill_id = b.id), 0) as paid_amount,
        (b.amount - COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.spp_bill_id = b.id), 0)) as remaining_amount,
        CASE 
          WHEN b.status != 'paid' AND b.due_date < CURDATE() THEN 1 
          ELSE 0 
        END as is_overdue
      FROM spp_bills b
      JOIN students s ON b.student_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (student_id) {
      sql += ` AND b.student_id = ?`;
      params.push(student_id);
    }
    if (className) {
      sql += ` AND s.class = ?`;
      params.push(className);
    }
    if (status) {
      sql += ` AND b.status = ?`;
      params.push(status);
    }
    if (billing_month) {
      sql += ` AND b.billing_month = ?`;
      params.push(billing_month);
    }
    if (is_overdue === true || is_overdue === 'true' || is_overdue === 1 || is_overdue === '1') {
      sql += ` AND b.status != 'paid' AND b.due_date < CURDATE()`;
    }

    // Count
    const countSql = `SELECT COUNT(*) as total FROM (${sql}) as sub`;
    const [countRows] = await db.execute(countSql, params);
    const total = countRows[0].total;

    const limitNum = Math.max(1, parseInt(limit) || 10);
    const offsetNum = Math.max(0, (parseInt(page) - 1) * limitNum);

    sql += ` ORDER BY b.billing_month DESC, s.class ASC, s.name ASC LIMIT ${limitNum} OFFSET ${offsetNum}`;

    const [rows] = await db.execute(sql, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  }

  async updateStatus(id, status, connection = null) {
    const executor = connection || db;
    const sql = `UPDATE spp_bills SET status = ? WHERE id = ?`;
    const [result] = await executor.execute(sql, [status, id]);
    return result.affectedRows > 0;
  }

  async update(id, data) {
    const fields = [];
    const params = [];

    if (data.amount !== undefined) {
      fields.push('amount = ?');
      params.push(data.amount);
    }
    if (data.due_date !== undefined) {
      fields.push('due_date = ?');
      params.push(data.due_date);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      params.push(data.status);
    }
    if (data.description !== undefined) {
      fields.push('description = ?');
      params.push(data.description);
    }

    if (fields.length === 0) return this.findById(id);

    params.push(id);
    const sql = `UPDATE spp_bills SET ${fields.join(', ')} WHERE id = ?`;
    await db.execute(sql, params);
    return this.findById(id);
  }

  async delete(id) {
    const sql = `DELETE FROM spp_bills WHERE id = ?`;
    const [result] = await db.execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = new SppBillRepository();
