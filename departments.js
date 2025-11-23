import express from 'express';
import DepartmentController from '../controllers/departmentController.js';

const router = express.Router();


// GET /api/departments/:department_id/overview - Get department dashboard overview
router.get('/:department_id/overview', DepartmentController.getDepartmentOverview);

// GET /api/departments/:department_id/performance - Get department performance metrics
router.get('/:department_id/performance', DepartmentController.getDepartmentPerformance);

// GET /api/departments/:department_id/workload - Get team workload distribution
router.get('/:department_id/workload', DepartmentController.getTeamWorkload);

// GET /api/departments/:department_id/requests - Get department service requests with filtering
router.get('/:department_id/requests', DepartmentController.getDepartmentRequests);

// PUT /api/departments/requests/:requestId/assign - Assign request to user
router.put('/requests/:requestId/assign', DepartmentController.assignRequestToUser);

// POST /api/departments/requests/bulk-update - Bulk update request statuses
router.post('/requests/bulk-update', DepartmentController.bulkUpdateStatus);

export default router;