import Service from '../models/Service.js';

class ServiceController {
  // Create a new service
  static async createService(req, res) {
    try {
      const service = await Service.create(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Service created successfully',
        data: service
      });
    } catch (error) {
      console.error('Create service error:', error);
      res.status(400).json({
        success: false,
        message: 'Failed to create service',
        error: error.message
      });
    }
  }

  // Get all services
  static async getServices(req, res) {
    try {
      const services = await Service.findAll();
      
      res.json({
        success: true,
        count: services.length,
        data: services
      });
    } catch (error) {
      console.error('Get services error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch services',
        error: error.message
      });
    }
  }

  // Get service by ID
  static async getServiceById(req, res) {
    try {
      const service = await Service.findById(req.params.id);
      
      if (!service) {
        return res.status(404).json({
          success: false,
          message: 'Service not found'
        });
      }

      res.json({
        success: true,
        data: service
      });
    } catch (error) {
      console.error('Get service error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch service',
        error: error.message
      });
    }
  }

  // Update service - ADD THIS MISSING METHOD
  static async updateService(req, res) {
    try {
      const service = await Service.update(req.params.id, req.body);
      
      if (!service) {
        return res.status(404).json({
          success: false,
          message: 'Service not found'
        });
      }

      res.json({
        success: true,
        message: 'Service updated successfully',
        data: service
      });
    } catch (error) {
      console.error('Update service error:', error);
      res.status(400).json({
        success: false,
        message: 'Failed to update service',
        error: error.message
      });
    }
  }

  // Delete service - ADD THIS MISSING METHOD
  static async deleteService(req, res) {
    try {
      const service = await Service.delete(req.params.id);
      
      if (!service) {
        return res.status(404).json({
          success: false,
          message: 'Service not found'
        });
      }

      res.json({
        success: true,
        message: 'Service deleted successfully',
        data: service
      });
    } catch (error) {
      console.error('Delete service error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete service',
        error: error.message
      });
    }
  }

  // Get services by department
  static async getServicesByDepartment(req, res) {
    try {
      const { department } = req.params;
      const services = await Service.findByDepartment(department);
      
      res.json({
        success: true,
        count: services.length,
        data: services
      });
    } catch (error) {
      console.error('Get services by department error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch services',
        error: error.message
      });
    }
  }
}

export default ServiceController;