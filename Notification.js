// backend/models/Notification.js
import db from '../config/database.js';

class Notification {
    constructor(id, userId, title, message, type, isRead, createdAt) {
        this.id = id;
        this.user_id = userId;
        this.title = title;
        this.message = message;
        this.type = type;
        this.is_read = isRead;
        this.created_at = createdAt;
    }

    // Create a new notification
    static async create(notificationData) {
        const { user_id, title, message, type } = notificationData;
        
        const result = await db.query(
            `INSERT INTO notifications (user_id, title, message, type, is_read, created_at) 
             VALUES ($1, $2, $3, $4, $5, NOW()) 
             RETURNING *`,
            [user_id, title, message, type, false]
        );
        
        return new Notification(
            result.rows[0].id,
            result.rows[0].user_id,
            result.rows[0].title,
            result.rows[0].message,
            result.rows[0].type,
            result.rows[0].is_read,
            result.rows[0].created_at
        );
    }

    // Get all notifications for a user
    static async findByUserId(userId, limit = 50) {
        const result = await db.query(
            `SELECT * FROM notifications 
             WHERE user_id = $1 
             ORDER BY created_at DESC 
             LIMIT $2`,
            [userId, limit]
        );
        
        return result.rows.map(row => new Notification(
            row.id,
            row.user_id,
            row.title,
            row.message,
            row.type,
            row.is_read,
            row.created_at
        ));
    }

    // Get unread notifications for a user
    static async findUnreadByUserId(userId) {
        const result = await db.query(
            `SELECT * FROM notifications 
             WHERE user_id = $1 AND is_read = false 
             ORDER BY created_at DESC`,
            [userId]
        );
        
        return result.rows.map(row => new Notification(
            row.id,
            row.user_id,
            row.title,
            row.message,
            row.type,
            row.is_read,
            row.created_at
        ));
    }

    // Mark notification as read
    static async markAsRead(notificationId) {
        const result = await db.query(
            `UPDATE notifications 
             SET is_read = true 
             WHERE id = $1 
             RETURNING *`,
            [notificationId]
        );
        
        if (result.rows.length === 0) {
            return null;
        }
        
        return new Notification(
            result.rows[0].id,
            result.rows[0].user_id,
            result.rows[0].title,
            result.rows[0].message,
            result.rows[0].type,
            result.rows[0].is_read,
            result.rows[0].created_at
        );
    }

    // Mark all notifications as read for a user
    static async markAllAsRead(userId) {
        await db.query(
            `UPDATE notifications 
             SET is_read = true 
             WHERE user_id = $1 AND is_read = false`,
            [userId]
        );
        
        return true;
    }

    // Get notification by ID
    static async findById(notificationId) {
        const result = await db.query(
            `SELECT * FROM notifications WHERE id = $1`,
            [notificationId]
        );
        
        if (result.rows.length === 0) {
            return null;
        }
        
        const row = result.rows[0];
        return new Notification(
            row.id,
            row.user_id,
            row.title,
            row.message,
            row.type,
            row.is_read,
            row.created_at
        );
    }

    // Delete a notification
    static async delete(notificationId) {
        const result = await db.query(
            `DELETE FROM notifications WHERE id = $1 RETURNING *`,
            [notificationId]
        );
        
        return result.rows.length > 0;
    }

    // Get notification count for a user
    static async getUnreadCount(userId) {
        const result = await db.query(
            `SELECT COUNT(*) FROM notifications 
             WHERE user_id = $1 AND is_read = false`,
            [userId]
        );
        
        return parseInt(result.rows[0].count);
    }
}

// Make sure this is the LAST line in the file
export default Notification;