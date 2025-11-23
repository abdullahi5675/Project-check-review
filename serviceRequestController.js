// backend/controllers/serviceRequestController.js - ENHANCED
import ServiceRequest from '../models/ServiceRequest.js';
import { generateTrackingCode } from '../utils/generators.js';

class ServiceRequestController {
  static async getServiceRequests(req, res) {
    try {
      const serviceRequests = await ServiceRequest.findAll();
      res.status(200).json(serviceRequests);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getServiceRequestById(req, res) {
    const { id } = req.params;
    try {
      const serviceRequest = await ServiceRequest.findById(id);
      if (!serviceRequest) {
        return res.status(404).json({ message: 'Service request not found' });
      }
      res.status(200).json(serviceRequest);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getCustomerServiceRequests(req, res) {
    const { customerId } = req.params;
    try {
      const serviceRequests = await ServiceRequest.findByCustomer(customerId);
      res.status(200).json(serviceRequests);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getDepartmentServiceRequests(req, res) {
    const { department_id } = req.params;
    try {
      const serviceRequests = await ServiceRequest.findByDepartment(department_id);
      res.status(200).json(serviceRequests);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getServiceRequestsByStatus(req, res) {
    const { status } = req.params;
    try {
      const serviceRequests = await ServiceRequest.findByStatus(status);
      res.status(200).json(serviceRequests);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async createServiceRequest(req, res) {
    try {
      const {
        customer_id,
        service_type,
        department,
        priority = 'medium',
        description,
        contact_person,
        phone_number,
        email,
        business_address
      } = req.body;

      // Basic validation (SRS-aligned minimal fields)
      if (!customer_id || !service_type || !contact_person || !phone_number) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: customer_id, service_type, contact_person, phone_number'
        });
      }

      // Normalize department mapping (default to management)
      const departmentMap = {
        network: '1',
        technical: '2',
        support: '3',
        billing: '4',
        management: '5'
      };
      const department_id = departmentMap[(department || 'management').toLowerCase()] || '5';

      const serviceRequestData = {
        customer_id,
        service_type,
        department_id,
        priority,
        description: description || null,
        contact_person,
        phone_number,
        email: email || null,
        business_address: business_address || null
      };

      const newServiceRequest = await ServiceRequest.create(serviceRequestData);

      return res.status(201).json({
        success: true,
        message: 'Service request submitted and routed to management for review',
        data: newServiceRequest
      });
    } catch (error) {
      console.error('createServiceRequest error:', error);
      return res.status(500).json({ 
        success: false,
        message: 'Failed to create service request'
      });
    }
  }

  static async updateServiceRequest(req, res) {
    const { id } = req.params;
    try {
      const serviceRequest = await ServiceRequest.update(id, req.body);
      if (!serviceRequest) {
        return res.status(404).json({ message: 'Service request not found' });
      }
      res.status(200).json(serviceRequest);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async updateServiceRequestStatus(req, res) {
    const { id } = req.params;
    const { status } = req.body;
    try {
      const serviceRequest = await ServiceRequest.updateStatus(id, status);
      if (!serviceRequest) {
        return res.status(404).json({ 
          success: false,
          message: 'Service request not found' 
        });
      }
      res.status(200).json({
        success: true,
        data: serviceRequest,
        message: 'Status updated successfully'
      });
    } catch (error) {
      console.error('❌ Update status error:', error);
      res.status(500).json({ 
        success: false,
        message: 'Failed to update status',
        error: error.message 
      });
    }
  }

  static async deleteServiceRequest(req, res) {
    const { id } = req.params;
    try {
      const deleted = await ServiceRequest.delete(id);
      if (!deleted) {
        return res.status(404).json({ message: 'Service request not found' });
      }
      res.status(200).json({ message: 'Service request deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }



  static async assignServiceRequest(req, res) {
    const { id } = req.params;
    const { assignedTo } = req.body;
    try {
      const serviceRequest = await ServiceRequest.assignToUser(id, assignedTo);
      if (!serviceRequest) {
        return res.status(404).json({ 
          success: false,
          message: 'Service request not found' 
        });
      }
      res.status(200).json({
        success: true,
        data: serviceRequest,
        message: 'Service request assigned successfully'
      });
    } catch (error) {
      console.error('❌ Assign service request error:', error);
      res.status(500).json({ 
        success: false,
        message: 'Failed to assign service request',
        error: error.message 
      });
    }
  }
}

export default ServiceRequestController;