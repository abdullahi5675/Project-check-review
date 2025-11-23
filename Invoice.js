import pool from '../config/database.js';

class Invoice {
    static async create(invoiceData) {
        const { customer_id, service_request_id, amount, description, due_date } = invoiceData;
        const query = `
            INSERT INTO invoices (customer_id, service_request_id, amount, description, due_date, status)
            VALUES ($1, $2, $3, $4, $5, 'pending')
            RETURNING *
        `;
        const result = await pool.query(query, [customer_id, service_request_id, amount, description, due_date]);
        return result.rows[0];
    }

    static async findByCustomerId(customerId) {
        const query = 'SELECT * FROM invoices WHERE customer_id = $1 ORDER BY created_at DESC';
        const result = await pool.query(query, [customerId]);
        return result.rows;
    }

    static async findById(id) {
        const query = 'SELECT * FROM invoices WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    static async updateStatus(id, status) {
        const query = 'UPDATE invoices SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *';
        const result = await pool.query(query, [status, id]);
        return result.rows[0];
    }
}

export default Invoice;