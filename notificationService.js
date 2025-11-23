// backend/services/notificationService.js
import db from '../config/database.js';
import EmailService from './emailService.js';

class NotificationService {
    static async notifyWorkflowStep(workflowInstance, step) {
        const { assigned_to, service_request_id } = workflowInstance;
        
        const message = {
            title: `New Task Assigned: ${step.name}`,
            message: `You have been assigned to ${step.name} for service request ${service_request_id}`,
            type: 'workflow_assignment'
        };

        await this.createNotification(assigned_to, message);
        await EmailService.sendWorkflowAssignmentEmail(assigned_to, step, service_request_id);
    }

    static async notifyWorkflowCompletion(workflowInstance) {
        const serviceRequest = await this.getServiceRequest(workflowInstance.service_request_id);
        const customer = await this.getCustomer(serviceRequest.customer_id);

        const message = {
            title: 'Service Request Completed',
            message: `Your service request ${workflowInstance.service_request_id} has been completed.`,
            type: 'service_completion'
        };

        await this.createNotification(customer.user_id, message);
        await EmailService.sendCompletionEmail(customer.email, workflowInstance.service_request_id);
    }

    static async notifyApprovers(approval) {
        const approvers = await this.getApprovers(approval.approvalType);
        
        for (const approver of approvers) {
            const message = {
                title: 'Approval Required',
                message: `Your approval is required for service request ${approval.service_request_id}`,
                type: 'approval_required'
            };

            await this.createNotification(approver.id, message);
            await EmailService.sendApprovalRequestEmail(approver.email, approval);
        }
    }

    static async notifyOverCapping(customerId, usageData) {
        const customer = await this.getCustomer(customerId);
        
        const message = {
            title: 'Usage Limit Exceeded',
            message: `Your usage has exceeded the allocated limits. Current usage: ${usageData.totalUsage}`,
            type: 'usage_alert'
        };

        await this.createNotification(customer.user_id, message);
        await EmailService.sendUsageAlertEmail(customer.email, usageData);
    }

    static async requestRating(serviceRequestId) {
        const serviceRequest = await this.getServiceRequest(serviceRequestId);
        const customer = await this.getCustomer(serviceRequest.customer_id);

        const message = {
            title: 'Rate Your Service',
            message: 'Please rate your recent service experience',
            type: 'rating_request'
        };

        await this.createNotification(customer.user_id, message);
        await EmailService.sendRatingRequestEmail(customer.email, serviceRequestId);
    }

    static async notifyApprovalCompletion(approval) {
        const serviceRequest = await this.getServiceRequest(approval.service_request_id);
        
        const message = {
            title: 'Approval Completed',
            message: `Approval for service request ${approval.service_request_id} has been completed.`,
            type: 'approval_completed'
        };

        // Notify relevant users about approval completion
        await this.createNotification(serviceRequest.assigned_to, message);
    }

    static async notifyRejection(approval, comments) {
        const serviceRequest = await this.getServiceRequest(approval.service_request_id);
        
        const message = {
            title: 'Approval Rejected',
            message: `Approval for service request ${approval.service_request_id} was rejected. Comments: ${comments}`,
            type: 'approval_rejected'
        };

        await this.createNotification(serviceRequest.assigned_to, message);
    }

    static async createNotification(userId, message) {
        await db.query(
            'INSERT INTO notifications (user_id, title, message, type) VALUES ($1, $2, $3, $4)',
            [userId, message.title, message.message, message.type]
        );
    }

    static async getServiceRequest(serviceRequestId) {
        const result = await db.query(
            'SELECT * FROM service_requests WHERE id = $1',
            [serviceRequestId]
        );
        return result.rows[0];
    }

    static async getCustomer(customerId) {
        const result = await db.query(
            'SELECT * FROM customers WHERE id = $1',
            [customerId]
        );
        return result.rows[0];
    }

    static async getApprovers(approvalType) {
        const result = await db.query(
            'SELECT id, email FROM users WHERE role = $1 AND is_active = true',
            [approvalType]
        );
        return result.rows;
    }
}

export default NotificationService;