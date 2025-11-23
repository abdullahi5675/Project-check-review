// backend/models/Attachment.js
import db from '../config/database.js';

class Attachment {
  static async create(data) {
    const result = await db.query(
      `INSERT INTO attachments (service_request_id, user_id, filename, content_type, size_bytes, storage_path, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW()) RETURNING *`,
      [data.service_request_id, data.user_id, data.filename, data.content_type, data.size_bytes, data.storage_path]
    );
    return result.rows[0];
  }

  static async findByRequest(serviceRequestId) {
    const result = await db.query('SELECT * FROM attachments WHERE service_request_id = $1 ORDER BY created_at ASC', [serviceRequestId]);
    return result.rows;
  }
}

export default Attachment;
