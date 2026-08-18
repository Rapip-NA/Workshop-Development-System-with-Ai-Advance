const db = require('../config/database');

class NotificationRepository {
  async findById(id) {
    const sql = `
      SELECT 
        n.id,
        n.student_id,
        s.nis as student_nis,
        s.name as student_name,
        s.class as student_class,
        n.payment_id,
        p.payment_number,
        n.phone_number,
        n.message,
        n.status,
        n.sent_at,
        n.error_message,
        n.created_at,
        n.updated_at
      FROM whatsapp_notifications n
      JOIN students s ON n.student_id = s.id
      LEFT JOIN payments p ON n.payment_id = p.id
      WHERE n.id = ?
      LIMIT 1
    `;
    const [rows] = await db.execute(sql, [id]);
    return rows[0] || null;
  }

  async create({ student_id, payment_id = null, phone_number, message, status = 'pending' }, connection = null) {
    const executor = connection || db;
    const sql = `
      INSERT INTO whatsapp_notifications (student_id, payment_id, phone_number, message, status)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await executor.execute(sql, [
      student_id,
      payment_id,
      phone_number,
      message,
      status
    ]);
    return this.findById(result.insertId);
  }

  async updateStatus(id, { status, sent_at = null, error_message = null }) {
    const sql = `
      UPDATE whatsapp_notifications 
      SET status = ?, sent_at = ?, error_message = ? 
      WHERE id = ?
    `;
    const [result] = await db.execute(sql, [status, sent_at, error_message, id]);
    return result.affectedRows > 0;
  }

  async findAll({ page = 1, limit = 10, status, student_id, payment_id }) {
    let sql = `
      SELECT 
        n.id,
        n.student_id,
        s.nis as student_nis,
        s.name as student_name,
        s.class as student_class,
        n.payment_id,
        p.payment_number,
        n.phone_number,
        n.message,
        n.status,
        n.sent_at,
        n.error_message,
        n.created_at
      FROM whatsapp_notifications n
      JOIN students s ON n.student_id = s.id
      LEFT JOIN payments p ON n.payment_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ` AND n.status = ?`;
      params.push(status);
    }
    if (student_id) {
      sql += ` AND n.student_id = ?`;
      params.push(student_id);
    }
    if (payment_id) {
      sql += ` AND n.payment_id = ?`;
      params.push(payment_id);
    }

    // Count
    const countSql = `SELECT COUNT(*) as total FROM (${sql}) as sub`;
    const [countRows] = await db.execute(countSql, params);
    const total = countRows[0].total;

    const limitNum = Math.max(1, parseInt(limit) || 10);
    const offsetNum = Math.max(0, (parseInt(page) - 1) * limitNum);

    sql += ` ORDER BY n.created_at DESC LIMIT ${limitNum} OFFSET ${offsetNum}`;

    const [rows] = await db.execute(sql, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  }
}

module.exports = new NotificationRepository();
