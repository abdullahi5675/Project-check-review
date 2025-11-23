import express from 'express';
import ManagementController from '../controllers/managementController.js';

const router = express.Router();

// POST /api/management/approve/:id - Approve and route request to department
router.post('/approve/:id', ManagementController.approveAndRoute);

// POST /api/management/reject/:id - Reject service request
router.post('/reject/:id', ManagementController.rejectRequest);

// POST /api/management/escalate/:id - Escalate service request
router.post('/escalate/:id', ManagementController.escalateRequest);

// GET /api/management/escalated - Get escalated requests
router.get('/escalated', ManagementController.getEscalatedRequests);

export default router;