const db = require('../config/database');

class UserRepository {
  async findByEmail(email) {
    const sql = `SELECT * FROM users WHERE email = ? LIMIT 1`;
    const [rows] = await db.execute(sql, [email]);
    return rows[0] || null;
  }

  async findById(id) {
    const sql = `
      SELECT id, name, email, role, is_active, created_at, updated_at
      FROM users
      WHERE id = ?
      LIMIT 1
    `;
    const [rows] = await db.execute(sql, [id]);
    return rows[0] || null;
  }

  async create({ name, email, password, role = 'staff', is_active = 1 }) {
    const sql = `
      INSERT INTO users (name, email, password, role, is_active)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [name, email, password, role, is_active]);
    return this.findById(result.insertId);
  }

  async findAll({ page = 1, limit = 10, role, is_active }) {
    let sql = `SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE 1=1`;
    const params = [];

    if (role) {
      sql += ` AND role = ?`;
      params.push(role);
    }

    if (is_active !== undefined && is_active !== null && is_active !== '') {
      sql += ` AND is_active = ?`;
      params.push(Number(is_active));
    }

    // Count total
    const countSql = `SELECT COUNT(*) as total FROM (${sql}) as sub`;
    const [countRows] = await db.execute(countSql, params);
    const total = countRows[0].total;

    const limitNum = Math.max(1, parseInt(limit) || 10);
    const offsetNum = Math.max(0, (parseInt(page) - 1) * limitNum);

    sql += ` ORDER BY id DESC LIMIT ${limitNum} OFFSET ${offsetNum}`;

    const [rows] = await db.execute(sql, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  }

  async update(id, data) {
    const fields = [];
    const params = [];

    if (data.name !== undefined) {
      fields.push('name = ?');
      params.push(data.name);
    }
    if (data.email !== undefined) {
      fields.push('email = ?');
      params.push(data.email);
    }
    if (data.password !== undefined) {
      fields.push('password = ?');
      params.push(data.password);
    }
    if (data.role !== undefined) {
      fields.push('role = ?');
      params.push(data.role);
    }
    if (data.is_active !== undefined) {
      fields.push('is_active = ?');
      params.push(data.is_active);
    }

    if (fields.length === 0) return this.findById(id);

    params.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    await db.execute(sql, params);
    return this.findById(id);
  }

  async delete(id) {
    const sql = `DELETE FROM users WHERE id = ?`;
    const [result] = await db.execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = new UserRepository();
