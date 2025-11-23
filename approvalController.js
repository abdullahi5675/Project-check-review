// backend/controllers/approvalController.js
import Approval from '../models/Approval.js';
import NotificationService from '../services/notificationService.js';
import AuditLog from '../models/AuditLog.js';

class ApprovalController {
    static async createApprovalRequest(req, res) {
        try {
            const { serviceRequestId, approvalType, requiredApprovers } = req.body;
            if (!serviceRequestId || !approvalType || requiredApprovers === undefined) {
                return res.status(400).json({ success: false, message: 'serviceRequestId, approvalType and requiredApprovers are required' });
            }

            // TODO RBAC: ensure only authorized roles can create approval requests
            const approval = await Approval.create({ serviceRequestId, approvalType, requiredApprovers });

            try {
                await NotificationService.notifyApprovers(approval);
            } catch (e) {
                // Notification failure should not prevent creation
                console.error('notifyApprovers error:', e);
            }

            return res.status(201).json({ success: true, data: approval });
        } catch (error) {
            console.error('createApprovalRequest error:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    static async approveRequest(req, res) {
        const { id } = req.params;
        const { approverId, comments } = req.body;
        try {
            if (!approverId) {
                return res.status(400).json({ success: false, message: 'approverId is required' });
            }

            // TODO RBAC: ensure approverId matches a permitted approver for this approval
            const approval = await Approval.findByPk(id);
            if (!approval) {
                return res.status(404).json({ success: false, message: 'Approval request not found' });
            }

            const prevStatus = approval.status;
            await Approval.addApproval(id, approverId, 'approved', comments || '');

            let fullyApproved = false;
            try {
                fullyApproved = await Approval.isFullyApproved(id);
            } catch (_) {}

            if (fullyApproved) {
                await Approval.update(id, { status: 'approved' });
                try { await NotificationService.notifyApprovalCompletion(approval); } catch (e) { console.error('notifyApprovalCompletion error:', e); }
            }

            try {
                await AuditLog.create({
                    user_id: approverId,
                    action: 'approval_approved',
                    entity_type: 'approval',
                    entity_id: id,
                    old_values: { status: prevStatus },
                    new_values: { status: fullyApproved ? 'approved' : prevStatus, fully_approved: fullyApproved }
                });
            } catch (e) { console.error('AuditLog error:', e); }

            return res.status(200).json({ success: true, data: { ...approval, fullyApproved } });
        } catch (error) {
            console.error('approveRequest error:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    static async rejectRequest(req, res) {
        const { id } = req.params;
        const { approverId, comments } = req.body;
        try {
            if (!approverId) {
                return res.status(400).json({ success: false, message: 'approverId is required' });
            }

            // TODO RBAC: ensure approverId matches a permitted approver for this approval
            const approval = await Approval.findByPk(id);
            if (!approval) {
                return res.status(404).json({ success: false, message: 'Approval request not found' });
            }

            const prevStatus = approval.status;
            await Approval.update(id, { status: 'rejected' });
            await Approval.addApproval(id, approverId, 'rejected', comments || '');

            try { await NotificationService.notifyRejection(approval, comments || ''); } catch (e) { console.error('notifyRejection error:', e); }

            try {
                await AuditLog.create({
                    user_id: approverId,
                    action: 'approval_rejected',
                    entity_type: 'approval',
                    entity_id: id,
                    old_values: { status: prevStatus },
                    new_values: { status: 'rejected' }
                });
            } catch (e) { console.error('AuditLog error:', e); }

            return res.status(200).json({ success: true, data: approval });
        } catch (error) {
            console.error('rejectRequest error:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    static async getPendingApprovals(req, res) {
        const { approverId } = req.params;
        try {
            const approvals = await Approval.findPendingByApprover(approverId);
            return res.status(200).json({ success: true, data: approvals });
        } catch (error) {
            console.error('getPendingApprovals error:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    static async getApprovalHistory(req, res) {
        const { serviceRequestId } = req.params;
        try {
            const approvals = await Approval.findByServiceRequest(serviceRequestId);
            return res.status(200).json({ success: true, data: approvals });
        } catch (error) {
            console.error('getApprovalHistory error:', error);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
    }
}

export default ApprovalController;