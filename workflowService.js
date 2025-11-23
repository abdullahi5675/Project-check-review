import pool from '../config/database.js';

class WorkflowService {
	// Start a new workflow instance
	static async startWorkflow({ workflowType, initiatorId, data }) {
		// Insert into workflow_instances table (pseudo-code, adjust to your schema)
		const result = await pool.query(
			`INSERT INTO workflow_instances (workflow_type, initiator_id, data, status, created_at)
			 VALUES ($1, $2, $3, $4, NOW()) RETURNING *`,
			[workflowType, initiatorId, JSON.stringify(data), 'pending']
		);
		return result.rows[0];
	}

	// Advance workflow to next step
	static async advanceWorkflow(instanceId, action, userId, comment) {
		// Example: update workflow_instances and log action in workflow_steps
		await pool.query(
			`INSERT INTO workflow_steps (instance_id, action, user_id, comment, timestamp)
			 VALUES ($1, $2, $3, $4, NOW())`,
			[instanceId, action, userId, comment]
		);
		// Update status if needed
		if (action === 'approve') {
			await pool.query(
				`UPDATE workflow_instances SET status = 'approved', updated_at = NOW() WHERE id = $1`,
				[instanceId]
			);
		} else if (action === 'reject') {
			await pool.query(
				`UPDATE workflow_instances SET status = 'rejected', updated_at = NOW() WHERE id = $1`,
				[instanceId]
			);
		}
		// Add more logic for multi-step workflows as needed
		return true;
	}

	// Get workflow instance with steps
	static async getWorkflowInstance(instanceId) {
		const instanceRes = await pool.query(
			`SELECT * FROM workflow_instances WHERE id = $1`,
			[instanceId]
		);
		const stepsRes = await pool.query(
			`SELECT * FROM workflow_steps WHERE instance_id = $1 ORDER BY timestamp ASC`,
			[instanceId]
		);
		return {
			...instanceRes.rows[0],
			steps: stepsRes.rows
		};
	}
}

export default WorkflowService;
