// backend/models/Customer.js - ENHANCED
import pool from '../config/database.js';

class Customer {
  static async create(data) {
    const { name, email, phone, companyName, taxId, address } = data;
    const result = await pool.query(
      `INSERT INTO customers (name, email, phone, company_name, tax_id, address, account_officer_id) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name, email, phone, companyName, taxId, address, null]
    );
    return result.rows[0];
  }

  static async findAll() {
    const result = await pool.query('SELECT * FROM customers');
    return result.rows;
  }

  static async findByPk(id) {
    const result = await pool.query('SELECT * FROM customers WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async update(id, data) {
    const { name, email, phone, companyName, taxId, address } = data;
    const result = await pool.query(
      `UPDATE customers SET name = $1, email = $2, phone = $3, 
       company_name = $4, tax_id = $5, address = $6 WHERE id = $7 RETURNING *`,
      [name, email, phone, companyName, taxId, address, id]
    );
    return result.rows[0];
  }

  static async destroy(id) {
    await pool.query('DELETE FROM customers WHERE id = $1', [id]);
  }

  static async assignAccountOfficer(customerId, officerId) {
    const result = await pool.query(
      'UPDATE customers SET account_officer_id = $1 WHERE id = $2 RETURNING *',
      [officerId, customerId]
    );
    return result.rows[0];
  }
}

export default Customer;