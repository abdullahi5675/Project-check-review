import pool from '../config/database.js';

class Service {
  // Create new service - UPDATED with workflow departments
  static async create(serviceData) {
    const query = `
      INSERT INTO services (
        service_code, service_name, service_category, service_type,
        description, department, requires_approval, sla_level,
        base_price, billing_cycle, is_active
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    
    const values = [
      serviceData.service_code,
      serviceData.service_name,
      serviceData.service_category,
      serviceData.service_type,
      serviceData.description || null,
      serviceData.department, // NEW: Critical - maps to workflow departments
      serviceData.requires_approval !== undefined ? serviceData.requires_approval : false,
      serviceData.sla_level || 'standard',
      serviceData.base_price || 0,
      serviceData.billing_cycle || 'monthly',
      serviceData.is_active !== undefined ? serviceData.is_active : true
    ];

    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Get all services
  static async findAll() {
    const query = 'SELECT * FROM services WHERE is_active = true ORDER BY service_name';
    const result = await pool.query(query);
    return result.rows;
  }

  // Get service by ID
  static async findById(id) {
    const query = 'SELECT * FROM services WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  // Get services by department
  static async findByDepartment(department) {
    const query = 'SELECT * FROM services WHERE department = $1 AND is_active = true ORDER BY service_name';
    const result = await pool.query(query, [department]);
    return result.rows;
  }

  // Get services by category
  static async findByCategory(category) {
    const query = 'SELECT * FROM services WHERE service_category = $1 AND is_active = true ORDER BY service_name';
    const result = await pool.query(query, [category]);
    return result.rows;
  }

  // Update service
  static async update(id, serviceData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(serviceData).forEach(key => {
      if (serviceData[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(serviceData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const query = `
      UPDATE services 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Delete service (soft delete)
  static async delete(id) {
    const query = 'UPDATE services SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  // Get service by code
  static async findByCode(serviceCode) {
    const query = 'SELECT * FROM services WHERE service_code = $1';
    const result = await pool.query(query, [serviceCode]);
    return result.rows[0];
  }
}

export default Service;
