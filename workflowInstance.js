// backend/models/WorkflowInstance.js
import db from '../config/database.js';

class WorkflowInstance {
    static async create(instanceData) {
        const { workflow_id, service_request_id, current_step, status, created_by } = instanceData;
        
        const result = await db.query(
            `INSERT INTO workflow_instances (workflow_id, service_request_id, current_step, status, created_by, created_at) 
             VALUES ($1, $2, $3, $4, $5, NOW()) 
             RETURNING *`,
            [workflow_id, service_request_id, current_step, status, created_by]
        );
        
        return result.rows[0];
    }

    static async findByTrackingCode(trackingCode) {
        const result = await db.query(
            `SELECT wi.*, sr.tracking_code, sr.title, sr.description
             FROM workflow_instances wi
             JOIN service_requests sr ON wi.service_request_id = sr.id
             WHERE sr.tracking_code = $1`,
            [trackingCode]
        );
        return result.rows[0];
    }

    static async updateStatus(instanceId, status) {
        const result = await db.query(
            `UPDATE workflow_instances 
             SET status = $1, updated_at = NOW() 
             WHERE id = $2 
             RETURNING *`,
            [status, instanceId]
        );
        return result.rows[0];
    }

    static async getActiveInstances() {
        const result = await db.query(
            `SELECT wi.*, sr.tracking_code, sr.title, c.company_name
             FROM workflow_instances wi
             JOIN service_requests sr ON wi.service_request_id = sr.id
             JOIN customers c ON sr.customer_id = c.id
             WHERE wi.status IN ('pending', 'in_progress')
             ORDER BY wi.created_at DESC`
        );
        return result.rows;
    }

    static async getInstanceHistory(instanceId) {
        const result = await db.query(
            `SELECT wh.*, u.username, u.email
             FROM workflow_history wh
             LEFT JOIN users u ON wh.action_by = u.id
             WHERE wh.workflow_instance_id = $1
             ORDER BY wh.created_at ASC`,
            [instanceId]
        );
        return result.rows;
    }
}

export default WorkflowInstance;