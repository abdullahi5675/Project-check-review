import pool from '../config/database.js';

class ServiceRequest {
  // Create new service request
  static async create(serviceRequestData) {
    const trackingId = await this.generateTrackingId();
    const query = `
      INSERT INTO service_requests (
        tracking_id, customer_id, service_type, department_id,
        priority, status, description, assigned_to,
        contact_person, phone_number, email, business_address,
        workflow_step
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;
    const values = [
      trackingId,
      serviceRequestData.customer_id,
      serviceRequestData.service_type,
      serviceRequestData.department_id,
      serviceRequestData.priority || 'medium',
      'pending_approval', // Initial status for management review
      serviceRequestData.description,
      serviceRequestData.assigned_to || null,
      serviceRequestData.contact_person || null,
      serviceRequestData.phone_number || null,
      serviceRequestData.email || null,
      serviceRequestData.business_address || null,
      'management_review' // Initial workflow step
    ];
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('❌ Database create error:', error.message);
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Generate tracking ID: SR-YYYY-0001
  static async generateTrackingId() {
    try {
      const year = new Date().getFullYear();
      const query = 'SELECT COUNT(*) FROM service_requests WHERE EXTRACT(YEAR FROM created_at) = $1';
      const result = await pool.query(query, [year]);
      const count = parseInt(result.rows[0].count) + 1;
      const sequence = count.toString().padStart(4, '0');
      return `SR-${year}-${sequence}`;
    } catch (error) {
      console.error('❌ Tracking ID generation error:', error);
      // Fallback tracking ID
      const timestamp = Date.now().toString().slice(-4);
      return `SR-${new Date().getFullYear()}-${timestamp}`;
    }
  }

  // Get all service requests
  static async findAll() {
    try {
      const query = `
        SELECT sr.*, c.company_name, c.customer_code, 
               u.first_name as assigned_first_name, u.last_name as assigned_last_name
        FROM service_requests sr
        LEFT JOIN customers c ON sr.customer_id = c.id
        LEFT JOIN users u ON sr.assigned_to = u.id
        ORDER BY sr.created_at DESC
      `;
      
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      console.error('❌ Find all service requests error:', error);
      throw error;
    }
  }

  // Get service request by ID
  static async findById(id) {
    try {
      const query = `
        SELECT sr.*, c.company_name, c.customer_code, c.phone_number as customer_phone,
               u.first_name as assigned_first_name, u.last_name as assigned_last_name
        FROM service_requests sr
        LEFT JOIN customers c ON sr.customer_id = c.id
        LEFT JOIN users u ON sr.assigned_to = u.id
        WHERE sr.id = $1
      `;
      
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      console.error('❌ Find by ID error:', error);
      throw error;
    }
  }

  // Get service requests by customer ID
  static async findByCustomerId(customerId) {
    try {
      const query = `
        SELECT sr.*, c.company_name, c.customer_code,
               u.first_name as assigned_first_name, u.last_name as assigned_last_name
        FROM service_requests sr
        LEFT JOIN customers c ON sr.customer_id = c.id
        LEFT JOIN users u ON sr.assigned_to = u.id
        WHERE sr.customer_id = $1
        ORDER BY sr.created_at DESC
      `;
      
      const result = await pool.query(query, [customerId]);
      return result.rows;
    } catch (error) {
      console.error('❌ Find by customer ID error:', error);
      throw error;
    }
  }

  // Get service requests by department_id
  static async findByDepartment(department_id) {
    const query = `
      SELECT sr.*, c.company_name, c.contact_person as customer_contact,
           u.first_name as assigned_first_name, u.last_name as assigned_last_name,
           d.code as department_code, d.name as department_name
      FROM service_requests sr
      LEFT JOIN customers c ON sr.customer_id = c.id
      LEFT JOIN users u ON sr.assigned_to = u.id
      LEFT JOIN departments d ON sr.department_id = d.id
      WHERE sr.department_id = $1
      ORDER BY sr.created_at DESC
    `;
    const result = await pool.query(query, [department_id]);
    return result.rows;
  }

  // Get service requests by status
  static async findByStatus(status) {
    try {
      const query = `
        SELECT sr.*, c.company_name, c.customer_code,
               u.first_name as assigned_first_name, u.last_name as assigned_last_name
        FROM service_requests sr
        LEFT JOIN customers c ON sr.customer_id = c.id
        LEFT JOIN users u ON sr.assigned_to = u.id
        WHERE sr.status = $1
        ORDER BY sr.created_at DESC
      `;
      
      const result = await pool.query(query, [status]);
      return result.rows;
    } catch (error) {
      console.error('❌ Find by status error:', error);
      throw error;
    }
  }

  // Update service request
  static async update(id, serviceRequestData) {
    try {
      const fields = [];
      const values = [];
      let paramCount = 1;

      Object.keys(serviceRequestData).forEach(key => {
        if (serviceRequestData[key] !== undefined) {
          fields.push(`${key} = $${paramCount}`);
          values.push(serviceRequestData[key]);
          paramCount++;
        }
      });

      if (fields.length === 0) {
        throw new Error('No fields to update');
      }

      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);

      const query = `
        UPDATE service_requests 
        SET ${fields.join(', ')}
        WHERE id = $${paramCount}
        RETURNING *
      `;

      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('❌ Update service request error:', error);
      throw error;
    }
  }


// Add to your existing ServiceRequest class

// Get service requests assigned to specific user
static async findByAssignedUser(userId) {
    try {
        const query = `
            SELECT sr.*, c.company_name, c.customer_code,
                   u.first_name as assigned_first_name, u.last_name as assigned_last_name
            FROM service_requests sr
            LEFT JOIN customers c ON sr.customer_id = c.id
            LEFT JOIN users u ON sr.assigned_to = u.id
            WHERE sr.assigned_to = $1
            ORDER BY sr.created_at DESC
        `;
        
        const result = await pool.query(query, [userId]);
        return result.rows;
    } catch (error) {
        console.error('❌ Find by assigned user error:', error);
        throw error;
    }
}

// Get service requests by status and department
static async findByStatusAndDepartment(status, department_id) {
  try {
    const query = `
      SELECT sr.*, c.company_name, c.customer_code,
           u.first_name as assigned_first_name, u.last_name as assigned_last_name,
           d.code as department_code, d.name as department_name
      FROM service_requests sr
      LEFT JOIN customers c ON sr.customer_id = c.id
      LEFT JOIN users u ON sr.assigned_to = u.id
      LEFT JOIN departments d ON sr.department_id = d.id
      WHERE sr.status = $1 AND sr.department_id = $2
      ORDER BY sr.created_at DESC
    `;
    const result = await pool.query(query, [status, department_id]);
    return result.rows;
  } catch (error) {
    console.error('❌ Find by status and department error:', error);
    throw error;
  }
}

// Get service requests created within date range
static async findByDateRange(startDate, endDate, department_id = null) {
  try {
    let query = `
      SELECT sr.*, c.company_name, c.customer_code,
           u.first_name as assigned_first_name, u.last_name as assigned_last_name,
           d.code as department_code, d.name as department_name
      FROM service_requests sr
      LEFT JOIN customers c ON sr.customer_id = c.id
      LEFT JOIN users u ON sr.assigned_to = u.id
      LEFT JOIN departments d ON sr.department_id = d.id
      WHERE sr.created_at BETWEEN $1 AND $2
    `;
    const params = [startDate, endDate];
    if (department_id) {
      query += ' AND sr.department_id = $3';
      params.push(department_id);
    }
    query += ' ORDER BY sr.created_at DESC';
    const result = await pool.query(query, params);
    return result.rows;
  } catch (error) {
    console.error('❌ Find by date range error:', error);
    throw error;
  }
}

// Get service request statistics for dashboard
static async getDashboardStats(department_id = null) {
  try {
    let query = `
      SELECT 
        COUNT(*) as total_requests,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_requests,
        COUNT(CASE WHEN status = 'assigned' THEN 1 END) as assigned_requests,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_requests,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_requests,
        COUNT(CASE WHEN priority = 'high' OR priority = 'critical' THEN 1 END) as high_priority_requests,
        AVG(CASE WHEN status = 'completed' THEN 
          EXTRACT(EPOCH FROM (completed_at - created_at))/3600 END) as avg_resolution_hours
      FROM service_requests
    `;
    const params = [];
    if (department_id) {
      query += ' WHERE department_id = $1';
      params.push(department_id);
    }
    const result = await pool.query(query, params);
    return result.rows[0];
  } catch (error) {
    console.error('❌ Get dashboard stats error:', error);
    throw error;
  }
}
  // Assign service request to user
  static async assignToUser(id, userId) {
    try {
      const query = `
        UPDATE service_requests 
        SET assigned_to = $1, status = 'assigned', updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;

      const result = await pool.query(query, [userId, id]);
      return result.rows[0];
    } catch (error) {
      console.error('❌ Assign to user error:', error);
      throw error;
    }
  }

  // Update service request status
  static async updateStatus(id, status) {
    try {
      const query = `
        UPDATE service_requests 
        SET status = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;

      const result = await pool.query(query, [status, id]);
      return result.rows[0];
    } catch (error) {
      console.error('❌ Update status error:', error);
      throw error;
    }
  }

  // Alias for controller compatibility
  static async findByCustomer(customerId) {
    return this.findByCustomerId(customerId);
  }
}

export default ServiceRequest;