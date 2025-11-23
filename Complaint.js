// backend/models/Complaint.js
import pool from '../config/database.js';

class Complaint {
    static async create(data) {
        const { customerId, subject, description, priority } = data;
        const result = await pool.query(
            `INSERT INTO complaints (customer_id, subject, description, priority, status) 
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [customerId, subject, description, priority, 'open']
        );
        return result.rows[0];
    }

    static async findAll() {
        const result = await pool.query('SELECT * FROM complaints');
        return result.rows;
    }

    static async findByPk(id) {
        const result = await pool.query('SELECT * FROM complaints WHERE id = $1', [id]);
        return result.rows[0];
    }

    static async findByCustomer(customerId) {
        const result = await pool.query(
            'SELECT * FROM complaints WHERE customer_id = $1 ORDER BY created_at DESC',
            [customerId]
        );
        return result.rows;
    }

    static async update(id, data) {
        const { status, resolution } = data;
        const result = await pool.query(
            `UPDATE complaints SET status = $1, resolution = $2, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $3 RETURNING *`,
            [status, resolution, id]
        );
        return result.rows[0];
    }
}

export default Complaint;