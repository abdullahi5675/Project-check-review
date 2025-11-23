// backend/models/CustomerUsage.js
import pool from '../config/database.js';

class CustomerUsage {
    static async create(data) {
        const { customerId, serviceType, usageData } = data;
        const result = await pool.query(
            `INSERT INTO customer_usage (customer_id, service_type, usage_data) 
             VALUES ($1, $2, $3) RETURNING *`,
            [customerId, serviceType, JSON.stringify(usageData)]
        );
        return result.rows[0];
    }

    static async findByCustomer(customerId, period = '30d') {
        let dateFilter = '';
        if (period === '7d') {
            dateFilter = 'AND recorded_at >= CURRENT_DATE - INTERVAL \'7 days\'';
        } else if (period === '30d') {
            dateFilter = 'AND recorded_at >= CURRENT_DATE - INTERVAL \'30 days\'';
        }

        const result = await pool.query(
            `SELECT * FROM customer_usage 
             WHERE customer_id = $1 ${dateFilter}
             ORDER BY recorded_at DESC`,
            [customerId]
        );
        return result.rows;
    }

    static async getUsageStats(customerId, period = '30d') {
        // Implementation for usage statistics
        const result = await pool.query(
            `SELECT 
                AVG((usage_data->>'totalUsage')::numeric) as average_usage,
                MAX((usage_data->>'totalUsage')::numeric) as peak_usage,
                COUNT(*) as record_count
             FROM customer_usage 
             WHERE customer_id = $1 
             AND recorded_at >= CURRENT_DATE - INTERVAL '30 days'`,
            [customerId]
        );
        return result.rows[0];
    }
}

export default CustomerUsage;