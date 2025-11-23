// backend/routes/workflow.js - ENHANCED
import express from 'express';
import WorkflowController from '../controllers/workflowController.js';
import AuthMiddleware from '../middleware/auth.js';

const router = express.Router();

// Workflow management
router.post('/initialize', AuthMiddleware, WorkflowController.initializeWorkflow);
router.get('/assigned-tasks', AuthMiddleware, WorkflowController.getAssignedTasks);
router.post('/tasks/:id/start', AuthMiddleware, WorkflowController.startTask);
router.post('/tasks/:id/complete', AuthMiddleware, WorkflowController.completeTask);
router.post('/tasks/:id/escalate', AuthMiddleware, WorkflowController.escalateTask);

// Workflow tracking
router.get('/track/:trackingCode', WorkflowController.trackWorkflow);
router.get('/instance/:id', AuthMiddleware, WorkflowController.getWorkflowInstance);

// Department workflows
router.get('/department/:departmentId', AuthMiddleware, WorkflowController.getDepartmentWorkflows);
router.post('/department/:departmentId/steps', AuthMiddleware, WorkflowController.updateWorkflowSteps);

export default router;