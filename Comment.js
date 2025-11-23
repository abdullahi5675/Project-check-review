// backend/models/Comment.js
import db from '../config/database.js';

class Comment {
  static async create(data) {
    const result = await db.query(
      `INSERT INTO comments (service_request_id, user_id, content, visibility, created_at)
       VALUES ($1, $2, $3, COALESCE($4, 'internal'), NOW()) RETURNING *`,
      [data.service_request_id, data.user_id, data.content, data.visibility]
    );
    return result.rows[0];
  }

  static async findByRequest(serviceRequestId, includeInternal = false) {
    const query = includeInternal
      ? 'SELECT * FROM comments WHERE service_request_id = $1 ORDER BY created_at ASC'
      : "SELECT * FROM comments WHERE service_request_id = $1 AND visibility = 'customer' ORDER BY created_at ASC";
    const result = await db.query(query, [serviceRequestId]);
    return result.rows;
  }
}

export default Comment;
