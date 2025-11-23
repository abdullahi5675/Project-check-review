import WorkflowService from '../services/workflowService.js';

class WorkflowController {
	// Initialize workflow (alias for startWorkflow)
	static async initializeWorkflow(req, res) {
		return WorkflowController.startWorkflow(req, res);
	}

	// Start a new workflow
	static async startWorkflow(req, res) {
		try {
			const { workflowType, data } = req.body;
			const initiatorId = req.user?.id || req.body.initiatorId;
			const instance = await WorkflowService.startWorkflow({ workflowType, initiatorId, data });
			res.status(201).json({ success: true, data: instance });
		} catch (error) {
			console.error('Start workflow error:', error);
			res.status(500).json({ success: false, message: 'Failed to start workflow', error: error.message });
		}
	}

	// Get assigned tasks
	static async getAssignedTasks(req, res) {
		try {
			const userId = req.user?.id;
			const tasks = await WorkflowService.getAssignedTasks(userId);
			res.json({ success: true, data: tasks });
		} catch (error) {
			console.error('Get assigned tasks error:', error);
			res.status(500).json({ success: false, message: 'Failed to get assigned tasks', error: error.message });
		}
	}

	// Start task
	static async startTask(req, res) {
		try {
			const { id } = req.params;
			const userId = req.user?.id;
			await WorkflowService.startTask(id, userId);
			res.json({ success: true, message: 'Task started' });
		} catch (error) {
			console.error('Start task error:', error);
			res.status(500).json({ success: false, message: 'Failed to start task', error: error.message });
		}
	}

	// Complete task
	static async completeTask(req, res) {
		try {
			const { id } = req.params;
			const { comment } = req.body;
			const userId = req.user?.id;
			await WorkflowService.completeTask(id, userId, comment);
			res.json({ success: true, message: 'Task completed' });
		} catch (error) {
			console.error('Complete task error:', error);
			res.status(500).json({ success: false, message: 'Failed to complete task', error: error.message });
		}
	}

	// Escalate task
	static async escalateTask(req, res) {
		try {
			const { id } = req.params;
			const { reason } = req.body;
			const userId = req.user?.id;
			await WorkflowService.escalateTask(id, userId, reason);
			res.json({ success: true, message: 'Task escalated' });
		} catch (error) {
			console.error('Escalate task error:', error);
			res.status(500).json({ success: false, message: 'Failed to escalate task', error: error.message });
		}
	}

	// Track workflow
	static async trackWorkflow(req, res) {
		try {
			const { trackingCode } = req.params;
			const workflow = await WorkflowService.trackWorkflow(trackingCode);
			res.json({ success: true, data: workflow });
		} catch (error) {
			console.error('Track workflow error:', error);
			res.status(500).json({ success: false, message: 'Failed to track workflow', error: error.message });
		}
	}

	// Get department workflows
	static async getDepartmentWorkflows(req, res) {
		try {
			const { departmentId } = req.params;
			const workflows = await WorkflowService.getDepartmentWorkflows(departmentId);
			res.json({ success: true, data: workflows });
		} catch (error) {
			console.error('Get department workflows error:', error);
			res.status(500).json({ success: false, message: 'Failed to get department workflows', error: error.message });
		}
	}

	// Update workflow steps
	static async updateWorkflowSteps(req, res) {
		try {
			const { departmentId } = req.params;
			const { steps } = req.body;
			await WorkflowService.updateWorkflowSteps(departmentId, steps);
			res.json({ success: true, message: 'Workflow steps updated' });
		} catch (error) {
			console.error('Update workflow steps error:', error);
			res.status(500).json({ success: false, message: 'Failed to update workflow steps', error: error.message });
		}
	}

	// Advance workflow
	static async advanceWorkflow(req, res) {
		try {
			const { instanceId, action, comment } = req.body;
			const userId = req.user?.id || req.body.userId;
			await WorkflowService.advanceWorkflow(instanceId, action, userId, comment);
			res.json({ success: true, message: 'Workflow advanced' });
		} catch (error) {
			console.error('Advance workflow error:', error);
			res.status(500).json({ success: false, message: 'Failed to advance workflow', error: error.message });
		}
	}

	// Get workflow instance
	static async getWorkflowInstance(req, res) {
		try {
			const { id } = req.params;
			const instance = await WorkflowService.getWorkflowInstance(id);
			res.json({ success: true, data: instance });
		} catch (error) {
			console.error('Get workflow instance error:', error);
			res.status(500).json({ success: false, message: 'Failed to get workflow instance', error: error.message });
		}
	}
}

export default WorkflowController;
