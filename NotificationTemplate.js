// backend/models/NotificationTemplate.js
import db from '../config/database.js';

class NotificationTemplate {
  static async create(data) {
    const result = await db.query(
      `INSERT INTO notification_templates (code, subject, body, channel, active)
       VALUES ($1, $2, $3, $4, COALESCE($5, true)) RETURNING *`,
      [data.code, data.subject, data.body, data.channel || 'email', data.active]
    );
    return result.rows[0];
  }

  static async findByCode(code) {
    const result = await db.query('SELECT * FROM notification_templates WHERE code = $1 AND active = true', [code]);
    return result.rows[0];
  }
}

export default NotificationTemplate;
