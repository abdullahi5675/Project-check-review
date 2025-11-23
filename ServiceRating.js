import pool from '../config/database.js';

class ServiceRating {
  static async create(ratingData) {
    const { serviceRequestId, rating, comment } = ratingData;
    const query = `
      INSERT INTO service_ratings (service_request_id, rating, comment, created_at)
      VALUES ($1, $2, $3, NOW())
      RETURNING *
    `;
    const result = await pool.query(query, [serviceRequestId, rating, comment]);
    return result.rows[0];
  }

  static async findByServiceRequest(serviceRequestId) {
    const query = 'SELECT * FROM service_ratings WHERE service_request_id = $1';
    const result = await pool.query(query, [serviceRequestId]);
    return result.rows[0];
  }

  static async findByService(serviceId) {
    const query = `
      SELECT sr.* FROM service_ratings sr
      JOIN service_requests sreq ON sr.service_request_id = sreq.id
      WHERE sreq.service_id = $1
    `;
    const result = await pool.query(query, [serviceId]);
    return result.rows;
  }

  static async findByDepartment(departmentId) {
    const query = `
      SELECT sr.* FROM service_ratings sr
      JOIN service_requests sreq ON sr.service_request_id = sreq.id
      WHERE sreq.department_id = $1
    `;
    const result = await pool.query(query, [departmentId]);
    return result.rows;
  }

  static async getAverageRating(serviceId) {
    const query = `
      SELECT AVG(sr.rating) as average_rating FROM service_ratings sr
      JOIN service_requests sreq ON sr.service_request_id = sreq.id
      WHERE sreq.service_id = $1
    `;
    const result = await pool.query(query, [serviceId]);
    return parseFloat(result.rows[0].average_rating) || 0;
  }

  static async getDepartmentRatingStats(departmentId) {
    const query = `
      SELECT 
        AVG(sr.rating) as average_rating,
        COUNT(sr.id) as total_ratings,
        COUNT(CASE WHEN sr.rating >= 4 THEN 1 END) as positive_ratings
      FROM service_ratings sr
      JOIN service_requests sreq ON sr.service_request_id = sreq.id
      WHERE sreq.department_id = $1
    `;
    const result = await pool.query(query, [departmentId]);
    return result.rows[0];
  }
}

export default ServiceRating;