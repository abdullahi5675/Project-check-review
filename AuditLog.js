// backend/models/AuditLog.js
import db from '../config/database.js';

class AuditLog {
    static async create(auditData) {
        const { user_id, action, entity_type, entity_id, old_values, new_values, ip_address } = auditData;
        
        const result = await db.query(
            `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, new_values, ip_address, created_at) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) 
             RETURNING *`,
            [user_id, action, entity_type, entity_id, JSON.stringify(old_values), JSON.stringify(new_values), ip_address]
        );
        
        return result.rows[0];
    }

    static async findByUser(userId, limit = 50) {
        const result = await db.query(
            `SELECT * FROM audit_logs 
             WHERE user_id = $1 
             ORDER BY created_at DESC 
             LIMIT $2`,
            [userId, limit]
        );
        return result.rows;
    }

    static async findByEntity(entityType, entityId) {
        const result = await db.query(
            `SELECT * FROM audit_logs 
             WHERE entity_type = $1 AND entity_id = $2 
             ORDER BY created_at DESC`,
            [entityType, entityId]
        );
        return result.rows;
    }

    static async getRecentActivity(limit = 100) {
        const result = await db.query(
            `SELECT al.*, u.username, u.email 
             FROM audit_logs al
             LEFT JOIN users u ON al.user_id = u.id
             ORDER BY al.created_at DESC 
             LIMIT $1`,
            [limit]
        );
        return result.rows;
    }
}

export default AuditLog;
