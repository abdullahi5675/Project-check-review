// Workflow Viewer Component - Service Request Progress Tracking
class WorkflowViewer {
    static async render(containerId, serviceRequestId = null) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = `
            <div class="workflow-viewer">
                <div class="workflow-header">
                    <h3><i class="fas fa-project-diagram"></i> Workflow Progress</h3>
                    ${serviceRequestId ? `<div class="request-id">Request: ${serviceRequestId}</div>` : ''}
                </div>
                
                <div class="workflow-timeline" id="workflowTimeline">
                    <div class="loading">Loading workflow...</div>
                </div>
                
                <div class="workflow-details" id="workflowDetails">
                    <div class="details-section">
                        <h4>Current Status</h4>
                        <div id="currentStatus" class="status-info">
                            <div class="loading">Loading status...</div>
                        </div>
                    </div>
                    
                    <div class="details-section">
                        <h4>Progress Summary</h4>
                        <div id="progressSummary" class="progress-info">
                            <div class="loading">Loading progress...</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.addWorkflowStyles();
        await this.loadWorkflowData(serviceRequestId);
    }
    
    static async loadWorkflowData(serviceRequestId) {
        try {
            // In real app, fetch from API
            const workflowData = this.getSampleWorkflowData(serviceRequestId);
            this.renderTimeline(workflowData.steps);
            this.renderCurrentStatus(workflowData.currentStep);
            this.renderProgressSummary(workflowData.summary);
        } catch (error) {
            console.error('Error loading workflow data:', error);
        }
    }
    
    static getSampleWorkflowData(serviceRequestId) {
        return {
            serviceRequestId: serviceRequestId || 'SR-2024-0001',
            currentStep: {
                id: 'step-4',
                name: 'Technical Implementation',
                status: 'in_progress',
                assignedTo: 'John Engineer',
                startedAt: '2024-01-20T10:00:00Z',
                estimatedCompletion: '2024-01-22T16:00:00Z'
            },
            steps: [
                {
                    id: 'step-1',
                    name: 'Request Submitted',
                    status: 'completed',
                    assignedTo: 'System',
                    completedAt: '2024-01-15T09:00:00Z',
                    duration: 'Instant',
                    notes: 'Customer submitted service request with tracking ID generated'
                },
                {
                    id: 'step-2',
                    name: 'Office Review',
                    status: 'completed',
                    assignedTo: 'Office Team',
                    completedAt: '2024-01-15T11:30:00Z',
                    duration: '2.5 hours',
                    notes: 'Request reviewed and forwarded to Network Department'
                },
                {
                    id: 'step-3',
                    name: 'Department Assignment',
                    status: 'completed',
                    assignedTo: 'Network Manager',
                    completedAt: '2024-01-16T09:00:00Z',
                    duration: '1 day',
                    notes: 'Assigned to field engineer for site survey and installation'
                },
                {
                    id: 'step-4',
                    name: 'Site Survey & Requirements',
                    status: 'in_progress',
                    assignedTo: 'John Engineer',
                    startedAt: '2024-01-20T10:00:00Z',
                    progress: 75,
                    notes: 'Site survey completed, equipment procurement in progress'
                },
                {
                    id: 'step-5',
                    name: 'Financial Approval',
                    status: 'pending',
                    assignedTo: 'Finance Team',
                    estimatedStart: '2024-01-22T09:00:00Z',
                    notes: 'Awaiting cost approval and payment processing'
                },
                {
                    id: 'step-6',
                    name: 'Service Installation',
                    status: 'pending',
                    assignedTo: 'Technical Team',
                    estimatedStart: '2024-01-25T10:00:00Z',
                    notes: 'Equipment installation and configuration'
                },
                {
                    id: 'step-7',
                    name: 'Service Activation',
                    status: 'pending',
                    assignedTo: 'Network Operations',
                    estimatedStart: '2024-01-26T14:00:00Z',
                    notes: 'Service activation and testing'
                },
                {
                    id: 'step-8',
                    name: 'Customer Handover',
                    status: 'pending',
                    assignedTo: 'Customer Success',
                    estimatedStart: '2024-01-27T10:00:00Z',
                    notes: 'Service delivery and customer training'
                }
            ],
            summary: {
                totalSteps: 8,
                completedSteps: 3,
                currentStep: 4,
                overallProgress: 45,
                estimatedCompletion: '2024-01-28T17:00:00Z',
                totalEstimatedTime: '12 days'
            }
        };
    }
    
    static renderTimeline(steps) {
        const container = document.getElementById('workflowTimeline');
        
        let html = '<div class="timeline">';
        
        steps.forEach((step, index) => {
            const statusClass = `status-${step.status}`;
            const isLast = index === steps.length - 1;
            
            html += `
                <div class="timeline-item ${statusClass}">
                    <div class="timeline-marker">
                        <div class="marker-icon">
                            ${this.getStepIcon(step.status)}
                        </div>
                        ${!isLast ? '<div class="timeline-line"></div>' : ''}
                    </div>
                    
                    <div class="timeline-content">
                        <div class="step-header">
                            <h5>${step.name}</h5>
                            <span class="step-status ${statusClass}">${step.status.replace('_', ' ')}</span>
                        </div>
                        
                        <div class="step-details">
                            <div class="detail-item">
                                <i class="fas fa-user"></i>
                                <span>Assigned to: ${step.assignedTo}</span>
                            </div>
                            
                            ${step.completedAt ? `
                                <div class="detail-item">
                                    <i class="fas fa-check-circle"></i>
                                    <span>Completed: ${new Date(step.completedAt).toLocaleString()}</span>
                                </div>
                            ` : ''}
                            
                            ${step.startedAt && step.status === 'in_progress' ? `
                                <div class="detail-item">
                                    <i class="fas fa-play-circle"></i>
                                    <span>Started: ${new Date(step.startedAt).toLocaleString()}</span>
                                </div>
                            ` : ''}
                            
                            ${step.estimatedStart && step.status === 'pending' ? `
                                <div class="detail-item">
                                    <i class="fas fa-clock"></i>
                                    <span>Estimated start: ${new Date(step.estimatedStart).toLocaleString()}</span>
                                </div>
                            ` : ''}
                            
                            ${step.duration ? `
                                <div class="detail-item">
                                    <i class="fas fa-hourglass-half"></i>
                                    <span>Duration: ${step.duration}</span>
                                </div>
                            ` : ''}
                        </div>
                        
                        ${step.progress ? `
                            <div class="step-progress">
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${step.progress}%"></div>
                                </div>
                                <span class="progress-text">${step.progress}% complete</span>
                            </div>
                        ` : ''}
                        
                        ${step.notes ? `
                            <div class="step-notes">
                                <i class="fas fa-sticky-note"></i>
                                <span>${step.notes}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }
    
    static renderCurrentStatus(currentStep) {
        const container = document.getElementById('currentStatus');
        
        container.innerHTML = `
            <div class="current-step">
                <div class="step-info">
                    <h5>${currentStep.name}</h5>
                    <span class="status-badge status-${currentStep.status}">${currentStep.status.replace('_', ' ')}</span>
                </div>
                
                <div class="step-meta">
                    <div class="meta-item">
                        <i class="fas fa-user"></i>
                        <span>${currentStep.assignedTo}</span>
                    </div>
                    <div class="meta-item">
                        <i class="fas fa-calendar"></i>
                        <span>Est. completion: ${new Date(currentStep.estimatedCompletion).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    static renderProgressSummary(summary) {
        const container = document.getElementById('progressSummary');
        
        container.innerHTML = `
            <div class="progress-summary">
                <div class="summary-stats">
                    <div class="stat-item">
                        <div class="stat-number">${summary.completedSteps}/${summary.totalSteps}</div>
                        <div class="stat-label">Steps Completed</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">${summary.overallProgress}%</div>
                        <div class="stat-label">Overall Progress</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">${summary.totalEstimatedTime}</div>
                        <div class="stat-label">Total Time</div>
                    </div>
                </div>
                
                <div class="overall-progress">
                    <div class="progress-bar large">
                        <div class="progress-fill" style="width: ${summary.overallProgress}%"></div>
                    </div>
                    <div class="progress-info">
                        <span>Estimated completion: ${new Date(summary.estimatedCompletion).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    static getStepIcon(status) {
        const icons = {
            'completed': '<i class="fas fa-check"></i>',
            'in_progress': '<i class="fas fa-cog fa-spin"></i>',
            'pending': '<i class="fas fa-clock"></i>',
            'cancelled': '<i class="fas fa-times"></i>'
        };
        return icons[status] || '<i class="fas fa-circle"></i>';
    }
    
    static addWorkflowStyles() {
        if (!document.getElementById('workflow-viewer-styles')) {
            const style = document.createElement('style');
            style.id = 'workflow-viewer-styles';
            style.textContent = `
                .workflow-viewer { background: white; border-radius: 10px; padding: 1.5rem; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                .workflow-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 2px solid #ecf0f1; padding-bottom: 1rem; }
                .request-id { background: #3498db; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.9rem; }
                .timeline { position: relative; }
                .timeline-item { display: flex; margin-bottom: 2rem; }
                .timeline-marker { display: flex; flex-direction: column; align-items: center; margin-right: 1.5rem; }
                .marker-icon { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 1rem; }
                .status-completed .marker-icon { background: #27ae60; }
                .status-in_progress .marker-icon { background: #3498db; }
                .status-pending .marker-icon { background: #95a5a6; }
                .timeline-line { width: 2px; height: 60px; background: #ecf0f1; margin-top: 10px; }
                .timeline-content { flex: 1; }
                .step-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
                .step-status { padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.8rem; font-weight: 600; text-transform: capitalize; }
                .status-completed { background: #d5f4e6; color: #27ae60; }
                .status-in_progress { background: #ebf3fd; color: #3498db; }
                .status-pending { background: #f4f6f7; color: #95a5a6; }
                .step-details { display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 0.5rem; }
                .detail-item { display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; color: #7f8c8d; }
                .step-progress { margin: 0.5rem 0; }
                .progress-bar { height: 8px; background: #ecf0f1; border-radius: 4px; overflow: hidden; }
                .progress-bar.large { height: 12px; }
                .progress-fill { height: 100%; background: #3498db; transition: width 0.3s ease; }
                .progress-text { font-size: 0.8rem; color: #7f8c8d; margin-left: 0.5rem; }
                .step-notes { display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem; padding: 0.5rem; background: #f8f9fa; border-radius: 4px; font-size: 0.9rem; color: #2c3e50; }
                .details-section { margin-bottom: 2rem; }
                .details-section h4 { margin: 0 0 1rem 0; color: #2c3e50; }
                .current-step { padding: 1rem; background: #f8f9fa; border-radius: 8px; }
                .step-info { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
                .step-meta { display: flex; gap: 2rem; }
                .meta-item { display: flex; align-items: center; gap: 0.5rem; color: #7f8c8d; }
                .summary-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
                .stat-item { text-align: center; padding: 1rem; background: #f8f9fa; border-radius: 8px; }
                .stat-number { font-size: 1.5rem; font-weight: bold; color: #2c3e50; }
                .stat-label { font-size: 0.9rem; color: #7f8c8d; }
                .overall-progress { text-align: center; }
                .progress-info { margin-top: 0.5rem; color: #7f8c8d; font-size: 0.9rem; }
                .loading { text-align: center; color: #7f8c8d; padding: 2rem; }
                @media (max-width: 768px) {
                    .workflow-header { flex-direction: column; gap: 1rem; }
                    .step-header { flex-direction: column; align-items: flex-start; gap: 0.5rem; }
                    .step-details { flex-direction: column; gap: 0.5rem; }
                    .step-meta { flex-direction: column; gap: 0.5rem; }
                    .summary-stats { grid-template-columns: 1fr; }
                }
            `;
            document.head.appendChild(style);
        }
    }
}
