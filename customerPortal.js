// Customer Portal Main Logic
class CustomerPortal {
    static currentCustomer = null;
    static serviceRequests = [];

    static init() {
        console.log('🚀 Initializing Customer Portal...');
        
        // For now, we'll use a demo customer - later we'll add authentication
        this.loadDemoCustomer();
        this.loadCustomerRequests();
        this.setupEventListeners();
    }

    static loadDemoCustomer() {
        // Use the actual customer data from your API response
        this.currentCustomer = {
            id: 'a8309f63-7489-42e0-a768-bf633366b3c5', // From your test data
            company_name: 'ABC Corporation Ltd',
            customer_code: 'CUST-2024-0001',
            contact_person: 'John Manager',
            phone_number: '08011111111',
            email: 'john@abccorp.com',
            business_address: '123 Business Street, Lagos'
        };
        
        document.getElementById('customerName').textContent = this.currentCustomer.company_name;
        
        // IMPORTANT: Initialize the form with customer data
        ServiceRequestForm.init(this.currentCustomer);
        console.log('✅ Customer data loaded:', this.currentCustomer);
    }

    static async loadCustomerRequests() {
        const requestsList = document.getElementById('recentRequestsList');
        requestsList.innerHTML = '<div class="loading">Loading your service requests...</div>';

        try {
            // Get service requests for this customer
            const response = await ServiceRequestApi.getByCustomer(this.currentCustomer.id);
            
            if (response.success) {
                this.serviceRequests = response.data;
                this.updateDashboardStats();
                this.renderRecentRequests();
            } else {
                requestsList.innerHTML = '<div class="error">Error loading service requests</div>';
            }
        } catch (error) {
            console.error('Error loading customer requests:', error);
            requestsList.innerHTML = '<div class="error">Failed to load service requests</div>';
        }
    }

    static updateDashboardStats() {
        const activeRequests = this.serviceRequests.filter(req => 
            req.status === 'pending' || req.status === 'assigned' || req.status === 'in_progress'
        ).length;
        
        const completedRequests = this.serviceRequests.filter(req => 
            req.status === 'completed'
        ).length;
        
        const pendingRequests = this.serviceRequests.filter(req => 
            req.status === 'pending'
        ).length;

        document.getElementById('activeRequestsCount').textContent = activeRequests;
        document.getElementById('completedRequestsCount').textContent = completedRequests;
        document.getElementById('pendingRequestsCount').textContent = pendingRequests;
    }

    static renderRecentRequests() {
        const container = document.getElementById('recentRequestsList');
        const recentRequests = this.serviceRequests.slice(0, 5); // Show last 5 requests

        if (recentRequests.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>No Service Requests Yet</h3>
                    <p>Get started by creating your first service request</p>
                    <button class="btn btn-primary" onclick="ServiceRequestForm.show()">
                        Create First Request
                    </button>
                </div>
            `;
            return;
        }

        let html = '';
        recentRequests.forEach(request => {
            const statusClass = this.getStatusClass(request.status);
            const statusIcon = this.getStatusIcon(request.status);
            
            html += `
                <div class="request-item" onclick="CustomerPortal.viewRequestDetail('${request.id}')">
                    <div class="request-main">
                        <div class="request-header">
                            <span class="tracking-id">${request.tracking_id}</span>
                            <span class="status-badge ${statusClass}">
                                <i class="fas ${statusIcon}"></i>
                                ${request.status}
                            </span>
                        </div>
                        <div class="request-details">
                            <h4>${request.service_type}</h4>
                            <p class="request-description">${request.description}</p>
                        </div>
                        <div class="request-meta">
                            <span class="department">
                                <i class="fas fa-building"></i>
                                ${request.department} Department
                            </span>
                            <span class="priority priority-${request.priority}">
                                ${request.priority} priority
                            </span>
                            <span class="date">
                                <i class="fas fa-calendar"></i>
                                ${Helpers.formatDate(request.created_at)}
                            </span>
                        </div>
                    </div>
                    <div class="request-actions">
                        <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); CustomerPortal.viewRequestDetail('${request.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    static getStatusClass(status) {
        const statusMap = {
            'pending': 'status-pending',
            'assigned': 'status-assigned',
            'in_progress': 'status-in-progress',
            'completed': 'status-completed',
            'cancelled': 'status-cancelled'
        };
        return statusMap[status] || 'status-pending';
    }

    static getStatusIcon(status) {
        const iconMap = {
            'pending': 'fa-clock',
            'assigned': 'fa-user-check',
            'in_progress': 'fa-spinner',
            'completed': 'fa-check-circle',
            'cancelled': 'fa-times-circle'
        };
        return iconMap[status] || 'fa-clock';
    }

    static viewRequestDetail(requestId) {
        // Navigate to request detail view
        alert('Request detail view would open for: ' + requestId);
        // window.location.href = `service-request-detail.html?id=${requestId}`;
    }

    static viewAllRequests() {
        // Navigate to all requests view
        alert('All requests view would open');
        // window.location.href = 'service-requests-list.html';
    }

    static setupEventListeners() {
        // Refresh data every 30 seconds
        setInterval(() => {
            this.loadCustomerRequests();
        }, 30000);
    }

    static logout() {
        // Temporary - later we'll implement proper authentication
        if (confirm('Are you sure you want to logout?')) {
            window.location.href = '../index.html';
        }
    }

    // Called when a new service request is created
    static onServiceRequestCreated(newRequest) {
        this.serviceRequests.unshift(newRequest);
        this.updateDashboardStats();
        this.renderRecentRequests();
        Helpers.showMessage('Service request created successfully!');
    }
}