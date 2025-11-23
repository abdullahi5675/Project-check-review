import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Track service request by tracking ID
router.get('/:trackingId', async (req, res) => {
    try {
        const { trackingId } = req.params;
        
        const result = await pool.query(`
            SELECT sr.*, c.company_name, c.contact_person
            FROM service_requests sr
            JOIN customers c ON sr.customer_id = c.id
            WHERE sr.tracking_id = $1
        `, [trackingId]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Service request not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Tracking error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to track service request'
        });
    }
});

export default router;