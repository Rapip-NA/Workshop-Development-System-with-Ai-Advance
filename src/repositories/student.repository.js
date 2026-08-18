const db = require('../config/database');

class StudentRepository {
  async findById(id) {
    const sql = `SELECT * FROM students WHERE id = ? LIMIT 1`;
    const [rows] = await db.execute(sql, [id]);
    return rows[0] || null;
  }

  async findByNis(nis) {
    const sql = `SELECT * FROM students WHERE nis = ? LIMIT 1`;
    const [rows] = await db.execute(sql, [nis]);
    return rows[0] || null;
  }

  async create({ nis, name, class: className, phone, address, is_active = 1 }) {
    const sql = `
      INSERT INTO students (nis, name, class, phone, address, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [nis, name, className, phone || null, address || null, is_active]);
    return this.findById(result.insertId);
  }

  async findAll({ page = 1, limit = 10, search, class: className, is_active }) {
    let sql = `SELECT * FROM students WHERE 1=1`;
    const params = [];

    if (search) {
      sql += ` AND (name LIKE ? OR nis LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (className) {
      sql += ` AND class = ?`;
      params.push(className);
    }

    if (is_active !== undefined && is_active !== null && is_active !== '') {
      sql += ` AND is_active = ?`;
      params.push(Number(is_active));
    }

    // Count
    const countSql = `SELECT COUNT(*) as total FROM (${sql}) as sub`;
    const [countRows] = await db.execute(countSql, params);
    const total = countRows[0].total;

    const limitNum = Math.max(1, parseInt(limit) || 10);
    const offsetNum = Math.max(0, (parseInt(page) - 1) * limitNum);

    sql += ` ORDER BY class ASC, name ASC LIMIT ${limitNum} OFFSET ${offsetNum}`;

    const [rows] = await db.execute(sql, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  }

  async findActiveByClass(className = null) {
    let sql = `SELECT id, nis, name, class, phone FROM students WHERE is_active = 1`;
    const params = [];
    if (className) {
      sql += ` AND class = ?`;
      params.push(className);
    }
    sql += ` ORDER BY class ASC, name ASC`;
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  async update(id, data) {
    const fields = [];
    const params = [];

    if (data.nis !== undefined) {
      fields.push('nis = ?');
      params.push(data.nis);
    }
    if (data.name !== undefined) {
      fields.push('name = ?');
      params.push(data.name);
    }
    if (data.class !== undefined) {
      fields.push('class = ?');
      params.push(data.class);
    }
    if (data.phone !== undefined) {
      fields.push('phone = ?');
      params.push(data.phone);
    }
    if (data.address !== undefined) {
      fields.push('address = ?');
      params.push(data.address);
    }
    if (data.is_active !== undefined) {
      fields.push('is_active = ?');
      params.push(data.is_active);
    }

    if (fields.length === 0) return this.findById(id);

    params.push(id);
    const sql = `UPDATE students SET ${fields.join(', ')} WHERE id = ?`;
    await db.execute(sql, params);
    return this.findById(id);
  }

  async delete(id) {
    const sql = `DELETE FROM students WHERE id = ?`;
    const [result] = await db.execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = new StudentRepository();
