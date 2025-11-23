// Management Approval Component
class ManagementApproval {
    static show(request) {
        const modalHtml = `
            <div class="approval-overlay">
                <div class="approval-modal">
                    <div class="approval-header">
                        <h3><i class="fas fa-clipboard-check"></i> Service Request Approval</h3>
                        <button class="btn-close" onclick="ManagementApproval.hide()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="request-details">
                        <h4>Request Details</h4>
                        <div class="detail-grid">
                            <div><strong>Tracking ID:</strong> ${request.tracking_id}</div>
                            <div><strong>Customer:</strong> ${request.company_name}</div>
                            <div><strong>Service Type:</strong> ${request.service_type}</div>
                            <div><strong>Priority:</strong> <span class="priority-${request.priority}">${request.priority}</span></div>
                            <div><strong>Description:</strong> ${request.description}</div>
                        </div>
                    </div>
                    
                    <div class="approval-actions">
                        <h4>Management Decision</h4>
                        
                        <div class="action-section">
                            <button class="btn btn-success" onclick="ManagementApproval.showApprovalForm('${request.id}')">
                                <i class="fas fa-check"></i> Approve & Route
                            </button>
                            <button class="btn btn-warning" onclick="ManagementApproval.showEscalationForm('${request.id}')">
                                <i class="fas fa-arrow-up"></i> Escalate
                            </button>
                            <button class="btn btn-danger" onclick="ManagementApproval.showRejectionForm('${request.id}')">
                                <i class="fas fa-times"></i> Reject
                            </button>
                        </div>
                        
                        <div id="actionForm" style="display: none;"></div>
                    </div>
                </div>
            </div>
        `;
        
        this.addStyles();
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }
    
    static showApprovalForm(requestId) {
        const formHtml = `
            <div class="action-form">
                <h5>Approve and Route to Department</h5>
                <form onsubmit="ManagementApproval.handleApproval(event, '${requestId}')">
                    <div class="form-group">
                        <label>Target Department *</label>
                        <select name="target_department" required>
                            <option value="">Select Department</option>
                            <option value="network">Network Department</option>
                            <option value="technical">Technical Department</option>
                            <option value="support">Support Department</option>
                            <option value="billing">Billing Department</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Management Comment</label>
                        <textarea name="comment" placeholder="Add approval notes..."></textarea>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn btn-success">Approve & Route</button>
                        <button type="button" class="btn btn-secondary" onclick="ManagementApproval.hideActionForm()">Cancel</button>
                    </div>
                </form>
            </div>
        `;
        document.getElementById('actionForm').innerHTML = formHtml;
        document.getElementById('actionForm').style.display = 'block';
    }
    
    static showRejectionForm(requestId) {
        const formHtml = `
            <div class="action-form">
                <h5>Reject Service Request</h5>
                <form onsubmit="ManagementApproval.handleRejection(event, '${requestId}')">
                    <div class="form-group">
                        <label>Rejection Reason *</label>
                        <textarea name="reason" required placeholder="Explain why this request is being rejected..."></textarea>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn btn-danger">Reject Request</button>
                        <button type="button" class="btn btn-secondary" onclick="ManagementApproval.hideActionForm()">Cancel</button>
                    </div>
                </form>
            </div>
        `;
        document.getElementById('actionForm').innerHTML = formHtml;
        document.getElementById('actionForm').style.display = 'block';
    }
    
    static showEscalationForm(requestId) {
        const formHtml = `
            <div class="action-form">
                <h5>Escalate Service Request</h5>
                <form onsubmit="ManagementApproval.handleEscalation(event, '${requestId}')">
                    <div class="form-group">
                        <label>Escalation Reason *</label>
                        <textarea name="escalation_reason" required placeholder="Why does this request need escalation?"></textarea>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn btn-warning">Escalate Request</button>
                        <button type="button" class="btn btn-secondary" onclick="ManagementApproval.hideActionForm()">Cancel</button>
                    </div>
                </form>
            </div>
        `;
        document.getElementById('actionForm').innerHTML = formHtml;
        document.getElementById('actionForm').style.display = 'block';
    }
    
    static async handleApproval(event, requestId) {
        event.preventDefault();
        const formData = new FormData(event.target);
        
        try {
            const response = await fetch(`/api/management/approve/${requestId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    target_department: formData.get('target_department'),
                    comment: formData.get('comment')
                })
            });
            
            const result = await response.json();
            if (result.success) {
                Helpers.showMessage('Request approved and routed successfully!');
                ManagementApproval.hide();
                // Refresh dashboard
                if (typeof DepartmentDashboard !== 'undefined') {
                    DepartmentDashboard.loadRequests();
                }
            } else {
                Helpers.showMessage(result.message, 'error');
            }
        } catch (error) {
            console.error('Approval error:', error);
            Helpers.showMessage('Failed to approve request', 'error');
        }
    }
    
    static async handleRejection(event, requestId) {
        event.preventDefault();
        const formData = new FormData(event.target);
        
        try {
            const response = await fetch(`/api/management/reject/${requestId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reason: formData.get('reason')
                })
            });
            
            const result = await response.json();
            if (result.success) {
                Helpers.showMessage('Request rejected successfully');
                ManagementApproval.hide();
                if (typeof DepartmentDashboard !== 'undefined') {
                    DepartmentDashboard.loadRequests();
                }
            } else {
                Helpers.showMessage(result.message, 'error');
            }
        } catch (error) {
            console.error('Rejection error:', error);
            Helpers.showMessage('Failed to reject request', 'error');
        }
    }
    
    static async handleEscalation(event, requestId) {
        event.preventDefault();
        const formData = new FormData(event.target);
        
        try {
            const response = await fetch(`/api/management/escalate/${requestId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    escalation_reason: formData.get('escalation_reason')
                })
            });
            
            const result = await response.json();
            if (result.success) {
                Helpers.showMessage('Request escalated successfully');
                ManagementApproval.hide();
                if (typeof DepartmentDashboard !== 'undefined') {
                    DepartmentDashboard.loadRequests();
                }
            } else {
                Helpers.showMessage(result.message, 'error');
            }
        } catch (error) {
            console.error('Escalation error:', error);
            Helpers.showMessage('Failed to escalate request', 'error');
        }
    }
    
    static hideActionForm() {
        document.getElementById('actionForm').style.display = 'none';
        document.getElementById('actionForm').innerHTML = '';
    }
    
    static hide() {
        const overlay = document.querySelector('.approval-overlay');
        if (overlay) overlay.remove();
    }
    
    static addStyles() {
        if (!document.getElementById('management-approval-styles')) {
            const style = document.createElement('style');
            style.id = 'management-approval-styles';
            style.textContent = `
                .approval-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.7);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
                
                .approval-modal {
                    background: white;
                    border-radius: 12px;
                    width: 90%;
                    max-width: 600px;
                    max-height: 90vh;
                    overflow-y: auto;
                }
                
                .approval-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.5rem;
                    border-bottom: 1px solid #ecf0f1;
                    background: #f8f9fa;
                    border-radius: 12px 12px 0 0;
                }
                
                .request-details, .approval-actions {
                    padding: 1.5rem;
                }
                
                .detail-grid {
                    display: grid;
                    gap: 0.5rem;
                    margin-top: 1rem;
                }
                
                .action-section {
                    display: flex;
                    gap: 1rem;
                    margin: 1rem 0;
                }
                
                .action-form {
                    background: #f8f9fa;
                    padding: 1rem;
                    border-radius: 8px;
                    margin-top: 1rem;
                }
                
                .priority-low { color: #27ae60; }
                .priority-medium { color: #f39c12; }
                .priority-high { color: #e74c3c; }
                .priority-critical { color: #8e44ad; font-weight: bold; }
            `;
            document.head.appendChild(style);
        }
    }
}

// Make globally available
window.ManagementApproval = ManagementApproval;