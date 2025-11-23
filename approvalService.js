// backend/services/approvalService.js
import Approval from '../models/Approval.js';
import NotificationService from './notificationService.js';
import AuditLog from '../models/AuditLog.js';

class ApprovalService {
    static async processApproval(approvalId, userId, decision, comments = '') {
        try {
            // Get the approval record
            const approval = await Approval.findByPk(approvalId);
            if (!approval) {
                throw new Error('Approval not found');
            }

            // Record the approval decision
            await Approval.addApproval(approvalId, userId, decision, comments);

            // Check if fully approved
            const isFullyApproved = await Approval.isFullyApproved(approvalId);

            // Log the action
            await AuditLog.create({
                user_id: userId,
                action: `approval_${decision}`,
                entity_type: 'approval',
                entity_id: approvalId,
                old_values: { status: approval.status },
                new_values: { status: decision, fully_approved: isFullyApproved }
            });

            // Notify relevant users
            await this.notifyApprovalDecision(approval, decision, userId);

            return {
                success: true,
                fully_approved: isFullyApproved,
                decision: decision
            };
        } catch (error) {
            console.error('Error processing approval:', error);
            throw error;
        }
    }

    static async notifyApprovalDecision(approval, decision, approvedBy) {
        try {
            const message = {
                title: `Approval ${decision === 'approved' ? 'Approved' : 'Rejected'}`,
                message: `Approval for service request ${approval.service_request_id} has been ${decision}`,
                type: `approval_${decision}`
            };

            // Notify the requester
            await NotificationService.createNotification(approval.created_by, message);

            // Notify other approvers if rejected
            if (decision === 'rejected') {
                const pendingApprovers = await this.getPendingApprovers(approval.id);
                for (const approver of pendingApprovers) {
                    await NotificationService.createNotification(approver.user_id, {
                        ...message,
                        message: `Approval for service request ${approval.service_request_id} was rejected. No further action required.`
                    });
                }
            }
        } catch (error) {
            console.error('Error notifying approval decision:', error);
        }
    }

    static async getPendingApprovers(approvalId) {
        // This would typically query for approvers who haven't approved yet
        // Simplified for demo
        return [];
    }

    static async checkApprovalRules(serviceRequestId, amount) {
        // Simplified approval rules for demo
        const rules = [
            { condition: amount <= 1000, required_approvals: 1 },
            { condition: amount > 1000 && amount <= 5000, required_approvals: 2 },
            { condition: amount > 5000, required_approvals: 3 }
        ];

        const applicableRule = rules.find(rule => rule.condition);
        return applicableRule ? applicableRule.required_approvals : 1;
    }
}

export default ApprovalService;