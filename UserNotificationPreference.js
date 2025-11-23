// backend/models/UserNotificationPreference.js
import db from '../config/database.js';

class UserNotificationPreference {
  static async setPreference(userId, channel, enabled) {
    const result = await db.query(
      `INSERT INTO user_notification_preferences (user_id, channel, enabled)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, channel) DO UPDATE SET enabled = EXCLUDED.enabled
       RETURNING *`,
      [userId, channel, enabled]
    );
    return result.rows[0];
  }

  static async getPreferences(userId) {
    const result = await db.query('SELECT * FROM user_notification_preferences WHERE user_id = $1', [userId]);
    return result.rows;
  }
}

export default UserNotificationPreference;
