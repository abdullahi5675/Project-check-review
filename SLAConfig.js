// backend/models/SLAConfig.js
import db from '../config/database.js';

class SLAConfig {
  static async create(data) {
    const result = await db.query(
      `INSERT INTO sla_configs (name, target_response_hours, target_resolution_hours, service_id, department, active)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6, true)) RETURNING *`,
      [data.name, data.target_response_hours, data.target_resolution_hours, data.service_id || null, data.department || null, data.active]
    );
    return result.rows[0];
  }

  static async findAll(activeOnly = true) {
    const query = activeOnly ? 'SELECT * FROM sla_configs WHERE active = true ORDER BY name' : 'SELECT * FROM sla_configs ORDER BY name';
    const result = await db.query(query);
    return result.rows;
  }
}

export default SLAConfig;
