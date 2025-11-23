import express from 'express';
import ServiceRequestController from '../controllers/serviceRequestController.js';

const router = express.Router();

// GET /api/service-requests - Get all service requests
router.get('/', ServiceRequestController.getServiceRequests);

// GET /api/service-requests/:id - Get service request by ID
router.get('/:id', ServiceRequestController.getServiceRequestById);

// GET /api/service-requests/customer/:customerId - Get service requests by customer ID
router.get('/customer/:customerId', ServiceRequestController.getCustomerServiceRequests);

// GET /api/service-requests/department/:department_id - Get service requests by department_id
router.get('/department/:department_id', ServiceRequestController.getDepartmentServiceRequests);

// GET /api/service-requests/status/:status - Get service requests by status
router.get('/status/:status', ServiceRequestController.getServiceRequestsByStatus);

// POST /api/service-requests - Create new service request
router.post('/', ServiceRequestController.createServiceRequest);

// PUT /api/service-requests/:id - Update service request
router.put('/:id', ServiceRequestController.updateServiceRequest);

// PUT /api/service-requests/:id/assign - Assign service request to user
router.put('/:id/assign', ServiceRequestController.assignServiceRequest);

// PUT /api/service-requests/:id/status - Update service request status
router.put('/:id/status', ServiceRequestController.updateServiceRequestStatus);

// DELETE /api/service-requests/:id - Delete service request
router.delete('/:id', ServiceRequestController.deleteServiceRequest);

export default router;