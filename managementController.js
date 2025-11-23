import ServiceRequest from '../models/ServiceRequest.js';

class ManagementController {
  // Approve and route service request to appropriate department
  static async approveAndRoute(req, res) {
    try {
      const { id } = req.params;
      const { target_department, comment } = req.body;
      
      // Department mapping
      const departmentMap = {
        'network': '1',
        'technical': '2', 
        'support': '3',
        'billing': '4',
        'management': '5'
      };
      
      const departmentId = departmentMap[target_department];
      if (!departmentId) {
        return res.status(400).json({
          success: false,
          message: 'Invalid target department'
        });
      }
      
      // Update service request with new department and approved status
      const updatedRequest = await ServiceRequest.update(id, {
        department_id: departmentId,
        status: 'approved',
        management_comment: comment,
        approved_at: new Date(),
        approved_by: req.user?.id
      });
      
      if (!updatedRequest) {
        return res.status(404).json({
          success: false,
          message: 'Service request not found'
        });
      }
      
      res.json({
        success: true,
        data: updatedRequest,
        message: `Request approved and routed to ${target_department} department`
      });
      
    } catch (error) {
      console.error('❌ Approve and route error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to approve and route request',
        error: error.message
      });
    }
  }
  
  // Reject service request
  static async rejectRequest(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      
      const updatedRequest = await ServiceRequest.update(id, {
        status: 'rejected',
        rejection_reason: reason,
        rejected_at: new Date(),
        rejected_by: req.user?.id
      });
      
      if (!updatedRequest) {
        return res.status(404).json({
          success: false,
          message: 'Service request not found'
        });
      }
      
      // Notify customer about rejection
      await this.notifyCustomerRejection(updatedRequest, reason);
      
      res.json({
        success: true,
        data: updatedRequest,
        message: 'Request rejected successfully'
      });
      
    } catch (error) {
      console.error('❌ Reject request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to reject request',
        error: error.message
      });
    }
  }
  
  // Escalate service request
  static async escalateRequest(req, res) {
    try {
      const { id } = req.params;
      const { escalation_reason } = req.body;
      
      const updatedRequest = await ServiceRequest.update(id, {
        status: 'escalated',
        escalation_reason,
        escalated_at: new Date(),
        escalated_by: req.user?.id,
        priority: 'high' // Auto-increase priority on escalation
      });
      
      if (!updatedRequest) {
        return res.status(404).json({
          success: false,
          message: 'Service request not found'
        });
      }
      
      res.json({
        success: true,
        data: updatedRequest,
        message: 'Request escalated successfully'
      });
      
    } catch (error) {
      console.error('❌ Escalate request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to escalate request',
        error: error.message
      });
    }
  }
  
  // Notify customer about rejection
  static async notifyCustomerRejection(request, reason) {
    try {
      // In a real system, this would send email/SMS
      console.log(`📧 Notifying customer about rejection: ${request.tracking_id}`);
      
      // Store notification for customer dashboard
      const notification = {
        id: `NOTIF-${Date.now()}`,
        customer_id: request.customer_id,
        type: 'request_rejected',
        title: `Service Request ${request.tracking_id} Rejected`,
        message: `Your service request has been rejected. Reason: ${reason}`,
        timestamp: new Date().toISOString(),
        read: false
      };
      
      // Store in database (simplified for demo)
      console.log('Customer notification:', notification);
    } catch (error) {
      console.error('Failed to notify customer:', error);
    }
  }
  
  // Get escalated requests
  static async getEscalatedRequests(req, res) {
    try {
      const escalatedRequests = await ServiceRequest.findByStatus('escalated');
      
      res.json({
        success: true,
        data: escalatedRequests,
        message: 'Escalated requests retrieved successfully'
      });
    } catch (error) {
      console.error('❌ Get escalated requests error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get escalated requests',
        error: error.message
      });
    }
  }
}

export default ManagementController;