import express from 'express';
import CustomerController from '../controllers/customerController.js';

const router = express.Router();

// GET /api/customers - Get all customers
router.get('/', CustomerController.getCustomers);

// GET /api/customers/:id - Get customer by ID
router.get('/:id', CustomerController.getCustomerById);

// POST /api/customers - Create new customer
router.post('/', CustomerController.createCustomer);

// PUT /api/customers/:id - Update customer
router.put('/:id', CustomerController.updateCustomer);

// DELETE /api/customers/:id - Delete customer
router.delete('/:id', CustomerController.deleteCustomer);

export default router;