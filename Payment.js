import pool from '../config/database.js';

class Payment {
    static async create(paymentData) {
        const { invoice_id, customer_id, amount, payment_method, transaction_id } = paymentData;
        const query = `
            INSERT INTO payments (invoice_id, customer_id, amount, payment_method, transaction_id, status)
            VALUES ($1, $2, $3, $4, $5, 'completed')
            RETURNING *
        `;
        const result = await pool.query(query, [invoice_id, customer_id, amount, payment_method, transaction_id]);
        return result.rows[0];
    }

    static async findByCustomerId(customerId) {
        const query = 'SELECT * FROM payments WHERE customer_id = $1 ORDER BY created_at DESC';
        const result = await pool.query(query, [customerId]);
        return result.rows;
    }

    static async findByInvoiceId(invoiceId) {
        const query = 'SELECT * FROM payments WHERE invoice_id = $1';
        const result = await pool.query(query, [invoiceId]);
        return result.rows;
    }
}

export default Payment;