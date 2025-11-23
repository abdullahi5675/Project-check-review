import pool from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
  static async create(userData) {
    const { username, email, password, first_name, last_name, department_id, role, job_title, phone } = userData;
    const hashedPassword = await bcrypt.hash(password, 12);
    const query = `
      INSERT INTO users (username, email, password_hash, first_name, last_name, department_id, role, job_title, phone)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, username, email, first_name, last_name, department_id, role, is_active
    `;
    const result = await pool.query(query, [username, email, hashedPassword, first_name, last_name, department_id, role, job_title, phone]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = `SELECT u.*, d.code as department_code, d.name as department_name
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE u.id = $1`;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0];
  }

  static async findByUsername(username) {
    const query = 'SELECT * FROM users WHERE username = $1';
    const result = await pool.query(query, [username]);
    return result.rows[0];
  }

  static async findAll() {
    const query = `SELECT u.*, d.code as department_code, d.name as department_name
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      ORDER BY u.first_name, u.last_name`;
    const result = await pool.query(query);
    return result.rows;
  }

  static async update(id, userData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(userData).forEach(key => {
      if (userData[key] !== undefined && key !== 'password') {
        fields.push(`${key} = $${paramCount}`);
        values.push(userData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    // Handle password update separately
    if (userData.password) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      fields.push('password_hash = $' + paramCount);
      values.push(hashedPassword);
      paramCount++;
    }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const query = `
      UPDATE users 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, username, email, first_name, last_name, department_id, role, is_active
    `;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const query = 'UPDATE users SET is_active = false WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
}

  static async findByDepartment(department_id, options = {}) {
    try {
      let query = `
        SELECT u.*, d.code as department_code, d.name as department_name
        FROM users u
        LEFT JOIN departments d ON u.department_id = d.id
        WHERE u.department_id = $1 AND u.is_active = true
      `;
      const params = [department_id];
      if (options.role) {
        query += ' AND u.role = $2';
        params.push(options.role);
      }
      query += ' ORDER BY u.first_name, u.last_name';
      const result = await pool.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('❌ Find by department error:', error);
      throw error;
    }
  }

  static async validatePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

export default User;