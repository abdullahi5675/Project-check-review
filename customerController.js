import Customer from '../models/Customer.js';

class CustomerController {
  // Create a new customer
  static async createCustomer(req, res) {
    try {
      const customer = await Customer.create(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Customer created successfully',
        data: customer
      });
    } catch (error) {
      console.error('Create customer error:', error);
      res.status(400).json({
        success: false,
        message: 'Failed to create customer',
        error: error.message
      });
    }
  }

  // Get all customers
  static async getCustomers(req, res) {
    try {
      const customers = await Customer.findAll();
      
      res.json({
        success: true,
        count: customers.length,
        data: customers
      });
    } catch (error) {
      console.error('Get customers error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch customers',
        error: error.message
      });
    }
  }

  // Get customer by ID
  static async getCustomerById(req, res) {
    try {
      const customer = await Customer.findById(req.params.id);
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }

      res.json({
        success: true,
        data: customer
      });
    } catch (error) {
      console.error('Get customer error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch customer',
        error: error.message
      });
    }
  }

  // Update customer
  static async updateCustomer(req, res) {
    try {
      const customer = await Customer.update(req.params.id, req.body);
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }

      res.json({
        success: true,
        message: 'Customer updated successfully',
        data: customer
      });
    } catch (error) {
      console.error('Update customer error:', error);
      res.status(400).json({
        success: false,
        message: 'Failed to update customer',
        error: error.message
      });
    }
  }

  // Delete customer
  static async deleteCustomer(req, res) {
    try {
      const customer = await Customer.delete(req.params.id);
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }

      res.json({
        success: true,
        message: 'Customer deleted successfully',
        data: customer
      });
    } catch (error) {
      console.error('Delete customer error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete customer',
        error: error.message
      });
    }
  }
}

export default CustomerController;