import pool from '../config/database.js';

class InvoiceController {
    static async generateInvoice(req, res) {
        try {
            const { serviceRequestId, amount, description } = req.body;
            
            const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
            
            const result = await pool.query(`
                INSERT INTO invoices (invoice_number, service_request_id, amount, description, status)
                VALUES ($1, $2, $3, $4, 'pending')
                RETURNING *
            `, [invoiceNumber, serviceRequestId, amount, description]);

            res.json({
                success: true,
                data: result.rows[0]
            });
        } catch (error) {
            console.error('Invoice generation error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to generate invoice'
            });
        }
    }

    static async getInvoices(req, res) {
        try {
            const result = await pool.query(`
                SELECT i.*, sr.tracking_id, sr.service_type, c.company_name
                FROM invoices i
                LEFT JOIN service_requests sr ON i.service_request_id = sr.id
                LEFT JOIN customers c ON sr.customer_id = c.id
                ORDER BY i.created_at DESC
            `);

            res.json({
                success: true,
                data: result.rows
            });
        } catch (error) {
            console.error('Get invoices error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch invoices'
            });
        }
    }
}

export default InvoiceController;