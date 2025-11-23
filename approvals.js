// backend/routes/approvals.js - ENHANCED
import express from 'express';
import ApprovalController from '../controllers/approvalController.js';
import AuthMiddleware from '../middleware/auth.js';

const router = express.Router();

router.post('/requests', AuthMiddleware, ApprovalController.createApprovalRequest);
router.get('/pending/:approverId', AuthMiddleware, ApprovalController.getPendingApprovals);
router.post('/:id/approve', AuthMiddleware, ApprovalController.approveRequest);
router.post('/:id/reject', AuthMiddleware, ApprovalController.rejectRequest);
router.get('/history/:serviceRequestId', AuthMiddleware, ApprovalController.getApprovalHistory);

export default router;