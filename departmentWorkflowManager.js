// Department Workflow Manager - Handles department-specific workflow operations
class DepartmentWorkflowManager {
    constructor(department) {
        this.department = department;
        this.workflows = [];
        this.init();
    }

    init() {
        this.loadDepartmentWorkflows();
        this.setupEventListeners();
    }

    async loadDepartmentWorkflows() {
        try {
            // In real app, fetch from API: /api/departments/${this.department}/workflows
            this.workflows = this.getSampleWorkflows();
            this.renderWorkflows();
        } catch (error) {
            console.error('Error loading department workflows:', error);
        }
    }

    getSampleWorkflows() {
        const baseWorkflows = [
            {
                id: 'WF-NET-001',
                serviceRequestId: 'SR-2024-0001',
                customerName: 'ABC Corporation',
                serviceType: 'Internet Installation',
                priority: 'high',
                status: 'in_progress',
                currentStep: 'Site Survey',
                assignedTo: 'John Engineer',
                createdAt: '2024-01-15T09:00:00Z',
                dueDate: '2024-01-25T17:00:00Z',
                progress: 60,
                department: 'network'
            },
            {
                id: 'WF-NET-002',
                serviceRequestId: 'SR-2024-0005',
                customerName: 'XYZ Enterprises',
                serviceType: 'Network Upgrade',
                priority: 'medium',
                status: 'pending_approval',
                currentStep: 'Technical Assessment',
                assignedTo: 'Sarah Tech Lead',
                createdAt: '2024-01-18T10:30:00Z',
                dueDate: '2024-02-01T17:00:00Z',
                progress: 25,
                department: 'network'
            },
            {
                id: 'WF-SUP-001',
                serviceRequestId: 'SR-2024-0003',
                customerName: 'Tech Solutions Inc',
                serviceType: 'Technical Support',
                priority: 'urgent',
                status: 'in_progress',
                currentStep: 'Issue Diagnosis',
                assignedTo: 'Mike Support',
                createdAt: '2024-01-20T14:15:00Z',
                dueDate: '2024-01-21T17:00:00Z',
                progress: 80,
                department: 'support'
            },
            {
                id: 'WF-BIL-001',
                serviceRequestId: 'SR-2024-0004',
                customerName: 'Digital Corp',
                serviceType: 'Billing Inquiry',
                priority: 'low',
                status: 'completed',
                currentStep: 'Invoice Generated',
                assignedTo: 'Lisa Billing',
                createdAt: '2024-01-16T11:00:00Z',
                completedAt: '2024-01-19T16:30:00Z',
                progress: 100,
                department: 'billing'
            }
        ];

        // Filter by department
        return baseWorkflows.filter(wf => wf.department === this.department);
    }

    renderWorkflows() {
        const container = document.getElementById('departmentWorkflows');
        if (!container) return;

        if (this.workflows.length === 0) {
            container.innerHTML = `
                <div class="no-workflows">
                    <i class="fas fa-inbox"></i>
                    <h3>No Active Workflows</h3>
                    <p>No workflows assigned to ${this.department} department</p>
                </div>
            `;
            return;
        }

        let html = '<div class="workflows-grid">';
        
        this.workflows.forEach(workflow => {
            html += this.renderWorkflowCard(workflow);
        });
        
        html += '</div>';
        container.innerHTML = html;
    }

    renderWorkflowCard(workflow) {
        const priorityClass = `priority-${workflow.priority}`;
        const statusClass = `status-${workflow.status}`;
        const isOverdue = new Date(workflow.dueDate) < new Date() && workflow.status !== 'completed';

        return `
            <div class="workflow-card ${statusClass} ${priorityClass}" data-workflow-id="${workflow.id}">
                <div class="workflow-header">
                    <div class="workflow-id">${workflow.serviceRequestId}</div>
                    <div class="workflow-priority ${priorityClass}">
                        <i class="fas fa-flag"></i>
                        ${workflow.priority}
                    </div>
                </div>
                
                <div class="workflow-content">
                    <h4>${workflow.customerName}</h4>
                    <p class="service-type">${workflow.serviceType}</p>
                    
                    <div class="workflow-meta">
                        <div class="meta-item">
                            <i class="fas fa-user"></i>
                            <span>${workflow.assignedTo}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-tasks"></i>
                            <span>${workflow.currentStep}</span>
                        </div>
                        <div class="meta-item ${isOverdue ? 'overdue' : ''}">
                            <i class="fas fa-calendar"></i>
                            <span>Due: ${new Date(workflow.dueDate).toLocaleDateString()}</span>
                        </div>
                    </div>
                    
                    <div class="workflow-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${workflow.progress}%"></div>
                        </div>
                        <span class="progress-text">${workflow.progress}% Complete</span>
                    </div>
                    
                    <div class="workflow-status">
                        <span class="status-badge ${statusClass}">
                            ${this.getStatusIcon(workflow.status)}
                            ${workflow.status.replace('_', ' ')}
                        </span>
                    </div>
                </div>
                
                <div class="workflow-actions">
                    ${this.renderWorkflowActions(workflow)}
                </div>
            </div>
        `;
    }

    renderWorkflowActions(workflow) {
        let actions = '';
        
        switch (workflow.status) {
            case 'pending':
                actions = `
                    <button class="btn btn-primary btn-sm" onclick="departmentWorkflow.startWorkflow('${workflow.id}')">
                        <i class="fas fa-play"></i> Start
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="departmentWorkflow.viewDetails('${workflow.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                `;
                break;
            case 'in_progress':
                actions = `
                    <button class="btn btn-success btn-sm" onclick="departmentWorkflow.updateProgress('${workflow.id}')">
                        <i class="fas fa-edit"></i> Update
                    </button>
                    <button class="btn btn-warning btn-sm" onclick="departmentWorkflow.escalateWorkflow('${workflow.id}')">
                        <i class="fas fa-exclamation-triangle"></i> Escalate
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="departmentWorkflow.viewDetails('${workflow.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                `;
                break;
            case 'pending_approval':
                actions = `
                    <button class="btn btn-success btn-sm" onclick="departmentWorkflow.approveWorkflow('${workflow.id}')">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="departmentWorkflow.rejectWorkflow('${workflow.id}')">
                        <i class="fas fa-times"></i> Reject
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="departmentWorkflow.viewDetails('${workflow.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                `;
                break;
            case 'completed':
                actions = `
                    <button class="btn btn-info btn-sm" onclick="departmentWorkflow.viewDetails('${workflow.id}')">
                        <i class="fas fa-eye"></i> View Report
                    </button>
                `;
                break;
            default:
                actions = `
                    <button class="btn btn-secondary btn-sm" onclick="departmentWorkflow.viewDetails('${workflow.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                `;
        }
        
        return actions;
    }

    getStatusIcon(status) {
        const icons = {
            'pending': '<i class="fas fa-clock"></i>',
            'in_progress': '<i class="fas fa-cog fa-spin"></i>',
            'pending_approval': '<i class="fas fa-hourglass-half"></i>',
            'completed': '<i class="fas fa-check-circle"></i>',
            'cancelled': '<i class="fas fa-times-circle"></i>'
        };
        return icons[status] || '<i class="fas fa-circle"></i>';
    }

    // Workflow Actions
    async startWorkflow(workflowId) {
        try {
            const workflow = this.workflows.find(w => w.id === workflowId);
            if (!workflow) return;

            // Update status
            workflow.status = 'in_progress';
            workflow.startedAt = new Date().toISOString();
            
            // In real app: await API call
            // await fetch(`/api/workflows/${workflowId}/start`, { method: 'POST' });
            
            this.showNotification(`Workflow ${workflowId} started successfully`, 'success');
            this.renderWorkflows();
        } catch (error) {
            this.showNotification('Failed to start workflow', 'error');
        }
    }

    async updateProgress(workflowId) {
        const workflow = this.workflows.find(w => w.id === workflowId);
        if (!workflow) return;

        const modal = this.createProgressUpdateModal(workflow);
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);
    }

    createProgressUpdateModal(workflow) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Update Workflow Progress</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="progressUpdateForm">
                        <div class="form-group">
                            <label>Current Step</label>
                            <input type="text" value="${workflow.currentStep}" readonly>
                        </div>
                        <div class="form-group">
                            <label>Progress (%)</label>
                            <input type="range" id="progressSlider" min="0" max="100" value="${workflow.progress}">
                            <span id="progressValue">${workflow.progress}%</span>
                        </div>
                        <div class="form-group">
                            <label>Status Update</label>
                            <select id="statusSelect">
                                <option value="in_progress" ${workflow.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                                <option value="pending_approval">Pending Approval</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Notes</label>
                            <textarea id="progressNotes" rows="3" placeholder="Add progress notes..."></textarea>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Cancel</button>
                            <button type="submit" class="btn btn-primary">Update Progress</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Add event listeners
        const slider = modal.querySelector('#progressSlider');
        const valueSpan = modal.querySelector('#progressValue');
        
        slider.addEventListener('input', () => {
            valueSpan.textContent = slider.value + '%';
        });

        const form = modal.querySelector('#progressUpdateForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitProgressUpdate(workflow.id, {
                progress: parseInt(slider.value),
                status: modal.querySelector('#statusSelect').value,
                notes: modal.querySelector('#progressNotes').value
            });
            modal.remove();
        });

        modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
        
        return modal;
    }

    async submitProgressUpdate(workflowId, updateData) {
        try {
            const workflow = this.workflows.find(w => w.id === workflowId);
            if (!workflow) return;

            // Update workflow
            workflow.progress = updateData.progress;
            workflow.status = updateData.status;
            workflow.lastUpdated = new Date().toISOString();
            
            if (updateData.notes) {
                workflow.notes = updateData.notes;
            }

            // In real app: await API call
            // await fetch(`/api/workflows/${workflowId}/progress`, {
            //     method: 'PUT',
            //     body: JSON.stringify(updateData)
            // });

            this.showNotification('Progress updated successfully', 'success');
            this.renderWorkflows();
        } catch (error) {
            this.showNotification('Failed to update progress', 'error');
        }
    }

    async escalateWorkflow(workflowId) {
        const reason = prompt('Please provide escalation reason:');
        if (!reason) return;

        try {
            const workflow = this.workflows.find(w => w.id === workflowId);
            if (!workflow) return;

            workflow.status = 'escalated';
            workflow.escalationReason = reason;
            workflow.escalatedAt = new Date().toISOString();

            this.showNotification(`Workflow ${workflowId} escalated successfully`, 'warning');
            this.renderWorkflows();
        } catch (error) {
            this.showNotification('Failed to escalate workflow', 'error');
        }
    }

    async approveWorkflow(workflowId) {
        try {
            const workflow = this.workflows.find(w => w.id === workflowId);
            if (!workflow) return;

            workflow.status = 'in_progress';
            workflow.approvedAt = new Date().toISOString();

            this.showNotification(`Workflow ${workflowId} approved`, 'success');
            this.renderWorkflows();
        } catch (error) {
            this.showNotification('Failed to approve workflow', 'error');
        }
    }

    async rejectWorkflow(workflowId) {
        const reason = prompt('Please provide rejection reason:');
        if (!reason) return;

        try {
            const workflow = this.workflows.find(w => w.id === workflowId);
            if (!workflow) return;

            workflow.status = 'rejected';
            workflow.rejectionReason = reason;
            workflow.rejectedAt = new Date().toISOString();

            this.showNotification(`Workflow ${workflowId} rejected`, 'warning');
            this.renderWorkflows();
        } catch (error) {
            this.showNotification('Failed to reject workflow', 'error');
        }
    }

    viewDetails(workflowId) {
        const workflow = this.workflows.find(w => w.id === workflowId);
        if (!workflow) return;

        // Open workflow viewer
        if (typeof WorkflowViewer !== 'undefined') {
            WorkflowViewer.render('workflowDetailsContainer', workflow.serviceRequestId);
        } else {
            // Fallback: show basic details
            alert(`Workflow Details:\n\nID: ${workflow.id}\nCustomer: ${workflow.customerName}\nService: ${workflow.serviceType}\nStatus: ${workflow.status}\nProgress: ${workflow.progress}%`);
        }
    }

    setupEventListeners() {
        // Filter workflows
        const filterButtons = document.querySelectorAll('.workflow-filter');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                this.filterWorkflows(filter);
            });
        });
    }

    filterWorkflows(filter) {
        let filteredWorkflows = this.workflows;
        
        if (filter !== 'all') {
            filteredWorkflows = this.workflows.filter(w => w.status === filter);
        }
        
        // Update display
        const originalWorkflows = this.workflows;
        this.workflows = filteredWorkflows;
        this.renderWorkflows();
        this.workflows = originalWorkflows;
    }

    showNotification(message, type = 'info') {
        // Use existing notification system
        if (typeof Helpers !== 'undefined' && Helpers.showMessage) {
            Helpers.showMessage(message, type);
        } else {
            alert(message);
        }
    }
}

// Make globally available
window.DepartmentWorkflowManager = DepartmentWorkflowManager;