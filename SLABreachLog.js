// backend/models/SLABreachLog.js
import db from '../config/database.js';

class SLABreachLog {
  static async log(data) {
    const result = await db.query(
      `INSERT INTO sla_breach_logs (service_request_id, step_id, sla_config_id, breached_at, breach_type, details)
       VALUES ($1, $2, $3, COALESCE($4, NOW()), $5, $6) RETURNING *`,
      [data.service_request_id, data.step_id || null, data.sla_config_id || null, data.breached_at, data.breach_type, data.details || null]
    );
    return result.rows[0];
  }

  static async findByRequest(serviceRequestId) {
    const result = await db.query('SELECT * FROM sla_breach_logs WHERE service_request_id = $1 ORDER BY breached_at DESC', [serviceRequestId]);
    return result.rows;
  }
}

export default SLABreachLog;
