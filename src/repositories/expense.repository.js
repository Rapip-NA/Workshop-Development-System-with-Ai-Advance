const db = require('../config/database');

class ExpenseRepository {
  async findById(id) {
    const sql = `
      SELECT 
        e.id,
        e.category,
        e.description,
        e.amount,
        e.expense_date,
        e.receipt_number,
        e.created_at,
        e.updated_at,
        e.recorded_by,
        u.name as recorded_by_name
      FROM expenses e
      LEFT JOIN users u ON e.recorded_by = u.id
      WHERE e.id = ?
      LIMIT 1
    `;
    const [rows] = await db.execute(sql, [id]);
    return rows[0] || null;
  }

  async create({ category, description, amount, expense_date, recorded_by, receipt_number }) {
    const sql = `
      INSERT INTO expenses (category, description, amount, expense_date, recorded_by, receipt_number)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [
      category,
      description,
      amount,
      expense_date,
      recorded_by || null,
      receipt_number || null
    ]);
    return this.findById(result.insertId);
  }

  async findAll({ page = 1, limit = 10, category, start_date, end_date, search }) {
    let sql = `
      SELECT 
        e.id,
        e.category,
        e.description,
        e.amount,
        e.expense_date,
        e.receipt_number,
        e.created_at,
        e.recorded_by,
        u.name as recorded_by_name
      FROM expenses e
      LEFT JOIN users u ON e.recorded_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (category) {
      sql += ` AND e.category = ?`;
      params.push(category);
    }
    if (start_date) {
      sql += ` AND e.expense_date >= ?`;
      params.push(start_date);
    }
    if (end_date) {
      sql += ` AND e.expense_date <= ?`;
      params.push(end_date);
    }
    if (search) {
      sql += ` AND (e.description LIKE ? OR e.receipt_number LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    // Count
    const countSql = `SELECT COUNT(*) as total FROM (${sql}) as sub`;
    const [countRows] = await db.execute(countSql, params);
    const total = countRows[0].total;

    const limitNum = Math.max(1, parseInt(limit) || 10);
    const offsetNum = Math.max(0, (parseInt(page) - 1) * limitNum);

    sql += ` ORDER BY e.expense_date DESC, e.id DESC LIMIT ${limitNum} OFFSET ${offsetNum}`;

    const [rows] = await db.execute(sql, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  }

  async update(id, data) {
    const fields = [];
    const params = [];

    if (data.category !== undefined) {
      fields.push('category = ?');
      params.push(data.category);
    }
    if (data.description !== undefined) {
      fields.push('description = ?');
      params.push(data.description);
    }
    if (data.amount !== undefined) {
      fields.push('amount = ?');
      params.push(data.amount);
    }
    if (data.expense_date !== undefined) {
      fields.push('expense_date = ?');
      params.push(data.expense_date);
    }
    if (data.receipt_number !== undefined) {
      fields.push('receipt_number = ?');
      params.push(data.receipt_number);
    }

    if (fields.length === 0) return this.findById(id);

    params.push(id);
    const sql = `UPDATE expenses SET ${fields.join(', ')} WHERE id = ?`;
    await db.execute(sql, params);
    return this.findById(id);
  }

  async delete(id) {
    const sql = `DELETE FROM expenses WHERE id = ?`;
    const [result] = await db.execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = new ExpenseRepository();
