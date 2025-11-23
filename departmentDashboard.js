// Add this at the VERY TOP of the file
if (typeof AuthUtils === 'undefined') {
    // Load auth utils if not already loaded
    const authScript = document.createElement('script');
    authScript.src = '../js/utils/auth.js';
    document.head.appendChild(authScript);
}

class DepartmentDashboard {
    constructor() {
        // Check authentication before initializing
        if (!this.checkAuth()) {
            return;
        }

        this.currentDepartment = this.currentUser.department;
        this.requests = [];
        this.teamMembers = [];
        this.filters = {
            status: 'all',
            priority: 'all'
        };
        
        this.init();
    }

    checkAuth() {
        if (!AuthUtils || !AuthUtils.isAuthenticated()) {
            window.location.href = '/login.html';
            return false;
        }

        this.currentUser = AuthUtils.getCurrentUser();
        
        // Check if user has department access
        if (!this.currentUser.department) {
            alert('You do not have department access.');
            AuthUtils.logout();
            return false;
        }

        return true;
    }

    // Update all API calls to use authenticated fetch
    async loadDashboardData() {
        try {
            const [overview, performance, requests, workload] = await Promise.all([
                AuthUtils.authenticatedFetch(`/api/departments/${this.currentDepartment}/overview`).then(r => r.json()),
                AuthUtils.authenticatedFetch(`/api/departments/${this.currentDepartment}/performance`).then(r => r.json()),
                AuthUtils.authenticatedFetch(`/api/departments/${this.currentDepartment}/requests?${new URLSearchParams(this.filters)}`).then(r => r.json()),
                AuthUtils.authenticatedFetch(`/api/departments/${this.currentDepartment}/workload`).then(r => r.json())
            ]);

            this.updateOverview(overview.data);
            this.updatePerformance(performance.data);
            this.updateRequests(requests.data);
            this.updateTeamWorkload(workload.data);
            
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            this.showError('Failed to load dashboard data. Please try again.');
        }
    }

    // Add logout functionality to your existing setupEventListeners
    setupEventListeners() {
        // Your existing event listeners...
        
        // Add logout button listener
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                AuthUtils.logout();
            });
        }
    }

    // Rest of your existing methods...
}

class DepartmentDashboard {
    constructor() {
        // Check authentication
        if (!AuthUtils.isAuthenticated()) {
            window.location.href = '/login.html';
            return;
        }

        // Check if user has department access
        const user = AuthUtils.getCurrentUser();
        if (!user.department) {
            alert('You do not have department access.');
            AuthUtils.logout();
            return;
        }

        this.currentDepartment = user.department;
        this.currentUser = user;
        this.requests = [];
        this.teamMembers = [];
        this.filters = {
            status: 'all',
            priority: 'all'
        };
        
        this.init();
    }

    // Update API calls to use authenticated fetch
    async loadDashboardData() {
        try {
            const [overview, performance, requests, workload] = await Promise.all([
                AuthUtils.authenticatedFetch(`/api/departments/${this.currentDepartment}/overview`).then(r => r.json()),
                AuthUtils.authenticatedFetch(`/api/departments/${this.currentDepartment}/performance`).then(r => r.json()),
                AuthUtils.authenticatedFetch(`/api/departments/${this.currentDepartment}/requests?${new URLSearchParams(this.filters)}`).then(r => r.json()),
                AuthUtils.authenticatedFetch(`/api/departments/${this.currentDepartment}/workload`).then(r => r.json())
            ]);

            this.updateOverview(overview.data);
            this.updatePerformance(performance.data);
            this.updateRequests(requests.data);
            this.updateTeamWorkload(workload.data);
            
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            this.showError('Failed to load dashboard data. Please try again.');
        }
    }

    // Add logout functionality
    setupEventListeners() {
        // Existing event listeners...
        
        // Add logout button listener
        document.getElementById('logoutBtn').addEventListener('click', () => {
            AuthUtils.logout();
        });
    }
}

class DepartmentDashboard {
    constructor() {
        this.currentDepartment = null;
        this.currentUser = null;
        this.requests = [];
        this.teamMembers = [];
        this.filters = {
            status: 'all',
            priority: 'all'
        };
        
        this.init();
    }

    async init() {
        try {
            await this.loadCurrentUser();
            await this.loadDashboardData();
            this.setupEventListeners();
            this.startAutoRefresh();
        } catch (error) {
            console.error('Failed to initialize dashboard:', error);
            this.showError('Failed to load dashboard. Please refresh the page.');
        }
    }

    async loadCurrentUser() {
        // For now, mock user data - in real app, this would come from auth
        this.currentUser = {
            id: 'user-1',
            name: 'Department Manager',
            department: 'network', // This would be dynamic
            role: 'department_manager'
        };
        this.currentDepartment = this.currentUser.department;
        
        document.getElementById('userName').textContent = this.currentUser.name;
        document.getElementById('deptName').textContent = this.formatDepartmentName(this.currentDepartment);
    }

    async loadDashboardData() {
        try {
            const [overview, performance, requests, workload] = await Promise.all([
                DepartmentApi.getOverview(this.currentDepartment),
                DepartmentApi.getPerformance(this.currentDepartment),
                DepartmentApi.getRequests(this.currentDepartment, this.filters),
                DepartmentApi.getTeamWorkload(this.currentDepartment)
            ]);

            this.updateOverview(overview.data);
            this.updatePerformance(performance.data);
            this.updateRequests(requests.data);
            this.updateTeamWorkload(workload.data);
            
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            this.showError('Failed to load dashboard data. Please try again.');
        }
    }

    updateOverview(overview) {
        // Update department stats
        const stats = overview.stats;
        document.getElementById('deptStats').innerHTML = `
            <div class="stat-card total">
                <span class="stat-value">${stats.total}</span>
                <span class="stat-label">Total Requests</span>
            </div>
            <div class="stat-card pending">
                <span class="stat-value">${stats.pending}</span>
                <span class="stat-label">Pending</span>
            </div>
            <div class="stat-card in-progress">
                <span class="stat-value">${stats.in_progress}</span>
                <span class="stat-label">In Progress</span>
            </div>
            <div class="stat-card completed">
                <span class="stat-value">${stats.completed}</span>
                <span class="stat-label">Completed</span>
            </div>
            <div class="stat-card high-priority">
                <span class="stat-value">${stats.high_priority}</span>
                <span class="stat-label">High Priority</span>
            </div>
        `;

        // Update recent activity
        this.updateRecentActivity(overview.recent_activity);
        
        // Update team members
        this.teamMembers = overview.team_members;
    }

    updatePerformance(performance) {
        const metrics = performance.metrics;
        document.getElementById('kpiSection').innerHTML = `
            <div class="kpi-card">
                <div class="kpi-icon">📊</div>
                <div class="kpi-content">
                    <h3>Completion Rate</h3>
                    <div class="kpi-value">${metrics.completion_rate}%</div>
                    <div class="kpi-trend">+2.5% from last week</div>
                </div>
            </div>
            <div class="kpi-card">
                <div class="kpi-icon">⏱️</div>
                <div class="kpi-content">
                    <h3>Avg. Resolution</h3>
                    <div class="kpi-value">${metrics.avg_resolution_time}h</div>
                    <div class="kpi-trend">-1.2h from last week</div>
                </div>
            </div>
            <div class="kpi-card">
                <div class="kpi-icon">⭐</div>
                <div class="kpi-content">
                    <h3>Satisfaction</h3>
                    <div class="kpi-value">${metrics.customer_satisfaction}%</div>
                    <div class="kpi-trend">+5% from last week</div>
                </div>
            </div>
            <div class="kpi-card">
                <div class="kpi-icon">🚀</div>
                <div class="kpi-content">
                    <h3>SLA Compliance</h3>
                    <div class="kpi-value">94%</div>
                    <div class="kpi-trend">On target</div>
                </div>
            </div>
        `;
    }

    updateRequests(requests) {
        this.requests = requests;
        const container = document.getElementById('requestsList');
        
        if (requests.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <h3>No requests found</h3>
                    <p>No service requests match your current filters.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = requests.map(request => `
            <div class="request-item" data-request-id="${request.id}">
                <div class="request-main">
                    <div class="request-header">
                        <span class="request-id">${request.tracking_id}</span>
                        <span class="priority-badge priority-${request.priority}">${request.priority}</span>
                        <span class="status-badge status-${request.status}">${request.status.replace('_', ' ')}</span>
                    </div>
                    <div class="request-body">
                        <h4 class="request-title">${request.service_type}</h4>
                        <p class="request-customer">${request.company_name}</p>
                        <p class="request-description">${request.description}</p>
                        <div class="request-meta">
                            <span class="meta-item">
                                <strong>Created:</strong> ${this.formatDate(request.created_at)}
                            </span>
                            ${request.due_date ? `
                                <span class="meta-item">
                                    <strong>Due:</strong> ${this.formatDate(request.due_date)}
                                </span>
                            ` : ''}
                            ${request.assigned_to ? `
                                <span class="meta-item">
                                    <strong>Assigned to:</strong> ${request.assigned_first_name} ${request.assigned_last_name}
                                </span>
                            ` : ''}
                        </div>
                    </div>
                </div>
                <div class="request-actions">
                    <button class="btn-view" onclick="dashboard.viewRequest('${request.id}')">
                        View Details
                    </button>
                    ${request.status === 'pending' ? `
                        <button class="btn-assign" onclick="dashboard.showAssignmentModal('${request.id}')">
                            Assign
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    updateTeamWorkload(workload) {
        const container = document.getElementById('teamWorkload');
        const teamData = workload.team_workload;
        
        container.innerHTML = teamData.map(member => `
            <div class="team-member">
                <div class="member-info">
                    <span class="member-name">${member.name}</span>
                    <span class="member-workload">${member.current_workload} tasks</span>
                </div>
                <div class="workload-bar">
                    <div class="workload-fill" style="width: ${Math.min(member.current_workload * 10, 100)}%"></div>
                </div>
            </div>
        `).join('');
    }

    updateRecentActivity(activities) {
        const container = document.getElementById('recentActivity');
        
        container.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">📋</div>
                <div class="activity-content">
                    <p class="activity-title">${activity.tracking_id}</p>
                    <p class="activity-details">${activity.customer_name} - ${activity.service_type}</p>
                    <span class="activity-time">${this.formatRelativeTime(activity.created_at)}</span>
                </div>
            </div>
        `).join('');
    }

    async viewRequest(requestId) {
        try {
            const request = await DepartmentApi.getRequestDetails(requestId);
            this.showRequestModal(request);
        } catch (error) {
            console.error('Failed to load request details:', error);
            this.showError('Failed to load request details.');
        }
    }

    showRequestModal(request) {
        const modal = document.getElementById('requestDetailModal');
        const details = document.getElementById('requestDetails');
        
        details.innerHTML = `
            <div class="request-detail-section">
                <h4>Basic Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Tracking ID:</label>
                        <span>${request.tracking_id}</span>
                    </div>
                    <div class="detail-item">
                        <label>Customer:</label>
                        <span>${request.company_name}</span>
                    </div>
                    <div class="detail-item">
                        <label>Service Type:</label>
                        <span>${request.service_type}</span>
                    </div>
                    <div class="detail-item">
                        <label>Priority:</label>
                        <span class="priority-badge priority-${request.priority}">${request.priority}</span>
                    </div>
                    <div class="detail-item">
                        <label>Status:</label>
                        <span class="status-badge status-${request.status}">${request.status.replace('_', ' ')}</span>
                    </div>
                    <div class="detail-item">
                        <label>Created:</label>
                        <span>${this.formatDate(request.created_at)}</span>
                    </div>
                </div>
            </div>
            <div class="request-detail-section">
                <h4>Description</h4>
                <p>${request.description}</p>
            </div>
            ${request.assigned_to ? `
            <div class="request-detail-section">
                <h4>Assignment</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Assigned To:</label>
                        <span>${request.assigned_first_name} ${request.assigned_last_name}</span>
                    </div>
                    <div class="detail-item">
                        <label>Due Date:</label>
                        <span>${request.due_date ? this.formatDate(request.due_date) : 'Not set'}</span>
                    </div>
                </div>
            </div>
            ` : ''}
        `;

        this.updateWorkflowActions(request);
        modal.style.display = 'block';
    }

    updateWorkflowActions(request) {
        const startWorkBtn = document.getElementById('startWorkBtn');
        const completeBtn = document.getElementById('completeBtn');
        const assignBtn = document.getElementById('assignBtn');
        
        // Show/hide buttons based on current status
        startWorkBtn.style.display = request.status === 'assigned' ? 'block' : 'none';
        completeBtn.style.display = request.status === 'in_progress' ? 'block' : 'none';
        assignBtn.style.display = request.status === 'pending' ? 'block' : 'none';
    }

    async showAssignmentModal(requestId) {
        this.currentAssignmentRequest = requestId;
        const modal = document.getElementById('assignmentModal');
        const assignToSelect = document.getElementById('assignTo');
        
        // Populate team members
        assignToSelect.innerHTML = `
            <option value="">Select Team Member</option>
            ${this.teamMembers.map(member => `
                <option value="${member.id}">${member.first_name} ${member.last_name}</option>
            `).join('')}
        `;
        
        // Set default due date to 3 days from now
        const defaultDueDate = new Date();
        defaultDueDate.setDate(defaultDueDate.getDate() + 3);
        document.getElementById('dueDate').value = defaultDueDate.toISOString().slice(0, 16);
        
        modal.style.display = 'block';
    }

    async assignRequest() {
        try {
            const formData = {
                userId: document.getElementById('assignTo').value,
                dueDate: document.getElementById('dueDate').value,
                notes: document.getElementById('assignmentNotes').value
            };

            if (!formData.userId) {
                this.showError('Please select a team member to assign.');
                return;
            }

            await DepartmentApi.assignRequest(this.currentAssignmentRequest, formData);
            this.showSuccess('Request assigned successfully!');
            this.closeModals();
            await this.loadDashboardData(); // Refresh data
            
        } catch (error) {
            console.error('Failed to assign request:', error);
            this.showError('Failed to assign request. Please try again.');
        }
    }

    setupEventListeners() {
        // Filter changes
        document.getElementById('statusFilter').addEventListener('change', (e) => {
            this.filters.status = e.target.value;
            this.loadDashboardData();
        });

        document.getElementById('priorityFilter').addEventListener('change', (e) => {
            this.filters.priority = e.target.value;
            this.loadDashboardData();
        });

        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.loadDashboardData();
        });

        // Modal close buttons
        document.querySelectorAll('.close, .cancel-btn').forEach(btn => {
            btn.addEventListener('click', () => this.closeModals());
        });

        // Assignment confirmation
        document.getElementById('confirmAssignBtn').addEventListener('click', () => {
            this.assignRequest();
        });

        // Workflow action buttons
        document.getElementById('startWorkBtn').addEventListener('click', () => {
            this.updateRequestStatus('in_progress');
        });

        document.getElementById('completeBtn').addEventListener('click', () => {
            this.updateRequestStatus('completed');
        });

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModals();
            }
        });
    }

    async updateRequestStatus(newStatus) {
        try {
            const requestId = this.currentAssignmentRequest;
            await DepartmentApi.updateRequestStatus(requestId, newStatus);
            this.showSuccess(`Request status updated to ${newStatus.replace('_', ' ')}`);
            this.closeModals();
            await this.loadDashboardData();
        } catch (error) {
            console.error('Failed to update request status:', error);
            this.showError('Failed to update request status.');
        }
    }

    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
        this.currentAssignmentRequest = null;
    }

    startAutoRefresh() {
        // Refresh data every 2 minutes
        setInterval(() => {
            this.loadDashboardData();
        }, 120000);
    }

    // Utility methods
    formatDepartmentName(dept) {
        return dept.charAt(0).toUpperCase() + dept.slice(1);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatRelativeTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
        
        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${Math.floor(diffHours / 24)}d ago`;
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type) {
        // Simple notification implementation
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 4px;
            color: white;
            z-index: 10000;
            ${type === 'error' ? 'background: #dc3545;' : 'background: #28a745;'}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new DepartmentDashboard();
});