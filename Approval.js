// backend/models/Approval.js
import pool from '../config/database.js';

class Approval {
    static async create(data) {
        const { serviceRequestId, approvalType, requiredApprovers } = data;
        const result = await pool.query(
            `INSERT INTO approvals (service_request_id, approval_type, required_approvers, status) 
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [serviceRequestId, approvalType, JSON.stringify(requiredApprovers), 'pending']
        );
        return result.rows[0];
    }

    static async findByPk(id) {
        const result = await pool.query('SELECT * FROM approvals WHERE id = $1', [id]);
        return result.rows[0];
    }

    static async findByServiceRequest(serviceRequestId) {
        const result = await pool.query(
            'SELECT * FROM approvals WHERE service_request_id = $1',
            [serviceRequestId]
        );
        return result.rows;
    }

    static async update(id, data) {
        const { status } = data;
        const result = await pool.query(
            'UPDATE approvals SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [status, id]
        );
        return result.rows[0];
    }

    static async addApproval(approvalId, approverId, comments, decision) {
        // First add to approval_decisions table
        const decisionResult = await pool.query(
            `INSERT INTO approval_decisions (approval_request_id, approver_id, decision, comments) 
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [approvalId, approverId, decision, comments]
        );

        // Then update the current_approvers in approvals table
        const approval = await this.findByPk(approvalId);
        const currentApprovers = approval.current_approvers || [];
        currentApprovers.push(approverId);

        await pool.query(
            'UPDATE approvals SET current_approvers = $1 WHERE id = $2',
            [JSON.stringify(currentApprovers), approvalId]
        );

        return decisionResult.rows[0];
    }

    static async isFullyApproved(id) {
        const approval = await this.findByPk(id);
        if (!approval) return false;

        const requiredApprovers = approval.required_approvers || [];
        const currentApprovers = approval.current_approvers || [];

        return currentApprovers.length >= requiredApprovers.length;
    }

    static async findPendingByApprover(approverId) {
        const result = await pool.query(
            `SELECT a.* FROM approvals a 
             WHERE a.status = 'pending' 
             AND a.required_approvers @> $1::jsonb`,
            [JSON.stringify([approverId])]
        );
        return result.rows;
    }
}

export default Approval;