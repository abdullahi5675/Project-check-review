import SecurityUtils from './utils/security.js';

/**
 * Galaxy ITT Customer Management System - Main Application Router
 * 
 * @description Handles SPA routing, navigation, and secure page rendering
 * @author Galaxy ITT Development Team
 * @version 1.0.0
 * @security XSS prevention, input validation, timing attack protection
 */
class GalaxyCMS {
    /** @private {string} Current active page */
    currentPage = 'dashboard';
    
    constructor() {
        this.init();
    }

    init() {
        // Load initial page based on URL hash
        this.route();

        // Handle browser back/forward buttons
        window.addEventListener('hashchange', () => {
            this.route();
        });

        // Handle initial page load
        window.addEventListener('load', () => {
            if (!window.location.hash) {
                window.location.hash = '#/dashboard';
            }
        });

        console.log('🚀 Galaxy CMS initialized');
    }

    async route() {
        const hash = window.location.hash.substring(1);
        const contentDiv = document.getElementById('content');

        // Default to dashboard if no hash
        if (!hash || hash === '/') {
            this.showDashboard(contentDiv);
            return;
        }
        
        // Validate hash to prevent timing attacks
        if (hash.length > 100 || !SecurityUtils.validateInput(hash)) {
            this.showNotFound(contentDiv);
            return;
        }

        // Route to appropriate page
        switch (hash) {
            case '/dashboard':
                this.showDashboard(contentDiv);
                break;
            case '/customers':
                this.showCustomers(contentDiv);
                break;
            case '/services':
                this.showServices(contentDiv);
                break;
            case '/invoices':
                this.showInvoices(contentDiv);
                break;
            case '/support':
                this.showSupport(contentDiv);
                break;
            case '/billing-dashboard':
                (await import('./pages/billingDashboard.js')).default(contentDiv);
                break;
            case '/customer-dashboard':
                (await import('./pages/customerDashboard.js')).default(contentDiv);
                break;
            case '/department-dashboard':
                (await import('./pages/departmentDashboard.js')).default(contentDiv);
                break;
            case '/network-dashboard':
                (await import('./pages/networkDashboard.js')).default(contentDiv);
                break;
            case '/ratings':
                (await import('./pages/ratings.js')).default(contentDiv);
                break;
            case '/register':
                (await import('./pages/login.js')).default(contentDiv); // Or create register.js if needed
                break;
            case '/service-requests':
                (await import('./pages/serviceRequests.js')).default(contentDiv);
                break;
            case '/staff-dashboard':
                (await import('./pages/staffDashboard.js')).default(contentDiv);
                break;
            case '/support-dashboard':
                (await import('./pages/supportDashboard.js')).default(contentDiv);
                break;
            case '/usage-monitor':
                (await import('./pages/usageMonitor.js')).default(contentDiv);
                break;
            case '/workflow':
                (await import('./pages/workflowDashboard.js')).default(contentDiv);
                break;
            case '/customer-portal':
                (await import('./pages/customerPortal.js')).default(contentDiv);
                break;
            case '/login':
                (await import('./pages/login.js')).default(contentDiv);
                break;
            default:
                if (hash.startsWith('/customers/')) {
                    const customerId = hash.split('/')[2];
                    if (customerId && SecurityUtils.validateInput(customerId)) {
                        this.showCustomerDetail(contentDiv, customerId);
                    } else {
                        this.showNotFound(contentDiv);
                    }
                } else {
                    this.showNotFound(contentDiv);
                }
        }

        // Update active navigation link
        this.updateActiveNavLink(hash);
    }

    updateActiveNavLink(currentHash) {
        // Remove active class from all links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Add active class to current link
        const currentLink = document.querySelector(`.nav-link[href="#${currentHash}"]`);
        if (currentLink) {
            currentLink.classList.add('active');
        }
    }

    async showDashboard(container) {
        container.innerHTML = `
            <div class="dashboard">
                <div class="dashboard-header">
                    <h1><i class="fas fa-tachometer-alt"></i> Dashboard</h1>
                    <p>Welcome to Galaxy ITT Customer Management System</p>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon customers">
                            <i class="fas fa-users"></i>
                        </div>
                        <div class="stat-info">
                            <h3 id="totalCustomers">0</h3>
                            <p>Total Customers</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon services">
                            <i class="fas fa-network-wired"></i>
                        </div>
                        <div class="stat-info">
                            <h3 id="totalServices">0</h3>
                            <p>Active Services</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon revenue">
                            <i class="fas fa-money-bill-wave"></i>
                        </div>
                        <div class="stat-info">
                            <h3 id="totalRevenue">₦0</h3>
                            <p>Monthly Revenue</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon tickets">
                            <i class="fas fa-ticket-alt"></i>
                        </div>
                        <div class="stat-info">
                            <h3 id="openTickets">0</h3>
                            <p>Open Tickets</p>
                        </div>
                    </div>
                </div>
                
                <div class="dashboard-content">
                    <div class="recent-customers">
                        <h3>Recent Customers</h3>
                        <div id="recentCustomersList" class="recent-list">
                            <div class="loading">Loading recent customers...</div>
                        </div>
                    </div>
                    
                    <div class="quick-actions">
                        <h3>Quick Actions</h3>
                        <div class="action-buttons">
                            <button class="action-btn" onclick="CustomerForm.show()">
                                <i class="fas fa-user-plus"></i>
                                Add Customer
                            </button>
                            <button class="action-btn" onclick="window.location.hash='#/services'">
                                <i class="fas fa-plus-circle"></i>
                                Create Service
                            </button>
                            <button class="action-btn" onclick="window.location.hash='#/invoices'">
                                <i class="fas fa-file-invoice"></i>
                                Generate Invoice
                            </button>
                            <button class="action-btn" onclick="window.location.hash='#/support'">
                                <i class="fas fa-headset"></i>
                                New Ticket
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Load dashboard data
        this.loadDashboardData();
    }

    async loadDashboardData() {
        try {
            // Load customers for stats
            const customersResponse = await CustomerApi.getCustomers();
            if (customersResponse?.success && Array.isArray(customersResponse.data)) {
                const customers = customersResponse.data;
                
                // Update customer count
                const totalCustomersEl = document.getElementById('totalCustomers');
                if (totalCustomersEl) {
                    totalCustomersEl.textContent = customers.length.toString();
                }
                
                // Show recent customers
                this.showRecentCustomers(customers.slice(0, 5));
                
                // Calculate revenue (mock data for now)
                const revenue = customers.length * 50000; // Mock calculation
                const totalRevenueEl = document.getElementById('totalRevenue');
                if (totalRevenueEl && typeof Helpers?.formatCurrency === 'function') {
                    totalRevenueEl.textContent = Helpers.formatCurrency(revenue);
                }
            }

            // Mock data for other stats (to be replaced with actual API calls)
            const totalServicesEl = document.getElementById('totalServices');
            const openTicketsEl = document.getElementById('openTickets');
            
            if (totalServicesEl) totalServicesEl.textContent = '12';
            if (openTicketsEl) openTicketsEl.textContent = '3';

        } catch (error) {
            console.error('Error loading dashboard data:', error);
            // Graceful degradation - show default values
            const elements = ['totalCustomers', 'totalServices', 'openTickets'];
            elements.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.textContent = '0';
            });
        }
    }

    showRecentCustomers(customers) {
        const container = document.getElementById('recentCustomersList');
        if (!container) return;
        
        if (!Array.isArray(customers) || customers.length === 0) {
            container.innerHTML = '<p class="no-data">No customers found</p>';
            return;
        }

        const fragment = document.createDocumentFragment();
        customers.forEach(customer => {
            if (!customer) return;
            
            const item = document.createElement('div');
            item.className = 'recent-item';
            
            const info = document.createElement('div');
            info.className = 'recent-item-info';
            
            const name = document.createElement('strong');
            name.textContent = customer.company_name || 'Unknown';
            
            const code = document.createElement('span');
            code.className = 'customer-code';
            code.textContent = customer.customer_code || '';
            
            info.appendChild(name);
            info.appendChild(code);
            
            const meta = document.createElement('div');
            meta.className = 'recent-item-meta';
            
            const status = document.createElement('span');
            status.className = `status-badge status-${customer.status || 'unknown'}`;
            status.textContent = customer.status || 'Unknown';
            
            const date = document.createElement('span');
            date.className = 'recent-date';
            date.textContent = typeof Helpers?.formatDate === 'function' ? 
                Helpers.formatDate(customer.created_at) : 'N/A';
            
            meta.appendChild(status);
            meta.appendChild(date);
            
            item.appendChild(info);
            item.appendChild(meta);
            fragment.appendChild(item);
        });

        container.innerHTML = '';
        container.appendChild(fragment);
    }

    async showCustomers(container) {
        await CustomerList.render(container);
    }

    async showServices(container) {
        container.innerHTML = `
            <div class="page-header">
                <h1><i class="fas fa-network-wired"></i> Service Management</h1>
                <p>Manage internet, voice, cloud, and other services</p>
            </div>
            <div class="coming-soon">
                <i class="fas fa-tools" style="font-size: 4rem; color: #bdc3c7; margin-bottom: 1rem;"></i>
                <h3>Service Management Coming Soon</h3>
                <p>This module is under development and will be available soon.</p>
                <button class="btn btn-primary" onclick="window.location.hash='#/customers'">
                    Go to Customers
                </button>
            </div>
        `;
    }

    async showInvoices(container) {
        container.innerHTML = `
            <div class="page-header">
                <h1><i class="fas fa-file-invoice"></i> Invoice Management</h1>
                <p>Generate and manage customer invoices</p>
            </div>
            <div class="coming-soon">
                <i class="fas fa-receipt" style="font-size: 4rem; color: #bdc3c7; margin-bottom: 1rem;"></i>
                <h3>Invoice Management Coming Soon</h3>
                <p>This module is under development and will be available soon.</p>
                <button class="btn btn-primary" onclick="window.location.hash='#/customers'">
                    Go to Customers
                </button>
            </div>
        `;
    }

    async showSupport(container) {
        container.innerHTML = `
            <div class="page-header">
                <h1><i class="fas fa-headset"></i> Support Tickets</h1>
                <p>Manage customer support requests and issues</p>
            </div>
            <div class="coming-soon">
                <i class="fas fa-ticket-alt" style="font-size: 4rem; color: #bdc3c7; margin-bottom: 1rem;"></i>
                <h3>Support System Coming Soon</h3>
                <p>This module is under development and will be available soon.</p>
                <button class="btn btn-primary" onclick="window.location.hash='#/customers'">
                    Go to Customers
                </button>
            </div>
        `;
    }

    async showCustomerDetail(container, customerId) {
        try {
            const response = await CustomerApi.getCustomerById(customerId);
            
            if (response.success) {
                const customer = response.data;
                const sanitizedCustomer = SecurityUtils.sanitizeObject(customer);
                
                container.innerHTML = `
                    <div class="customer-detail">
                        <div class="detail-header">
                            <button class="btn btn-secondary" onclick="window.location.hash='#/customers'">
                                <i class="fas fa-arrow-left"></i> Back to Customers
                            </button>
                            <h1>${sanitizedCustomer.company_name}</h1>
                            <div class="header-actions">
                                <button class="btn btn-success" onclick="CustomerList.editCustomer('${SecurityUtils.escapeHtml(customer.id)}')">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                            </div>
                        </div>
                    
                    <div class="detail-content">
                        <div class="detail-card">
                            <h3><i class="fas fa-info-circle"></i> Basic Information</h3>
                            <div class="detail-grid">
                                <div class="detail-item">
                                    <label>Customer Code:</label>
                                    <span>${sanitizedCustomer.customer_code}</span>
                                </div>
                                <div class="detail-item">
                                    <label>Legal Name:</label>
                                    <span>${sanitizedCustomer.legal_name || 'N/A'}</span>
                                </div>
                                <div class="detail-item">
                                    <label>Customer Type:</label>
                                    <span>${sanitizedCustomer.customer_type}</span>
                                </div>
                                <div class="detail-item">
                                    <label>Industry:</label>
                                    <span>${sanitizedCustomer.industry || 'N/A'}</span>
                                </div>
                                <div class="detail-item">
                                    <label>Status:</label>
                                    <span class="status-badge status-${customer.status}">${SecurityUtils.escapeHtml(customer.status)}</span>
                                </div>
                                <div class="detail-item">
                                    <label>Priority:</label>
                                    <span class="priority-badge priority-${customer.priority}">${SecurityUtils.escapeHtml(customer.priority)}</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="detail-card">
                            <h3><i class="fas fa-file-contract"></i> Business Details</h3>
                            <div class="detail-grid">
                                <div class="detail-item">
                                    <label>Registration Number:</label>
                                    <span>${sanitizedCustomer.registration_number || 'N/A'}</span>
                                </div>
                                <div class="detail-item">
                                    <label>Tax ID:</label>
                                    <span>${sanitizedCustomer.tax_id || 'N/A'}</span>
                                </div>
                                <div class="detail-item">
                                    <label>Website:</label>
                                    <span>${customer.website ? `<a href="${SecurityUtils.sanitizeUrl(customer.website)}" target="_blank" rel="noopener noreferrer">${SecurityUtils.escapeHtml(customer.website)}</a>` : 'N/A'}</span>
                                </div>
                                <div class="detail-item">
                                    <label>Credit Limit:</label>
                                    <span>${Helpers.formatCurrency(customer.credit_limit || 0)}</span>
                                </div>
                                <div class="detail-item">
                                    <label>Payment Terms:</label>
                                    <span>${SecurityUtils.escapeHtml(customer.payment_terms)} days</span>
                                </div>
                                <div class="detail-item">
                                    <label>Currency:</label>
                                    <span>${SecurityUtils.escapeHtml(customer.currency)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            } else {
                container.innerHTML = `
                    <div class="error">
                        <i class="fas fa-exclamation-triangle"></i>
                        Customer not found or error loading customer details.
                        <button class="btn btn-primary" onclick="window.location.hash='#/customers'">
                            Back to Customers
                        </button>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error showing customer detail:', error);
            container.innerHTML = `
                <div class="error">
                    <i class="fas fa-exclamation-triangle"></i>
                    Failed to load customer details. Please try again.
                    <button class="btn btn-primary" onclick="window.location.hash='#/customers'">
                        Back to Customers
                    </button>
                </div>
            `;
        }

        // Add detail page styles
        this.addDetailStyles();
    }

    addDetailStyles() {
        if (!document.getElementById('detail-styles')) {
            const style = document.createElement('style');
            style.id = 'detail-styles';
            style.textContent = `
                .dashboard {
                    padding: 0;
                }
                
                .dashboard-header {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 2rem;
                    border-radius: 10px;
                    margin-bottom: 2rem;
                }
                
                .dashboard-header h1 {
                    margin: 0 0 0.5rem 0;
                    font-size: 2.5rem;
                }
                
                .dashboard-header p {
                    margin: 0;
                    opacity: 0.9;
                    font-size: 1.1rem;
                }
                
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                }
                
                .stat-card {
                    background: white;
                    padding: 1.5rem;
                    border-radius: 10px;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    transition: transform 0.3s ease;
                }
                
                .stat-card:hover {
                    transform: translateY(-5px);
                }
                
                .stat-icon {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                    color: white;
                }
                
                .stat-icon.customers { background: #3498db; }
                .stat-icon.services { background: #9b59b6; }
                .stat-icon.revenue { background: #27ae60; }
                .stat-icon.tickets { background: #e74c3c; }
                
                .stat-info h3 {
                    margin: 0 0 0.25rem 0;
                    font-size: 2rem;
                    color: #2c3e50;
                }
                
                .stat-info p {
                    margin: 0;
                    color: #7f8c8d;
                    font-weight: 600;
                }
                
                .dashboard-content {
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: 2rem;
                }
                
                .recent-customers, .quick-actions {
                    background: white;
                    padding: 1.5rem;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                
                .recent-customers h3, .quick-actions h3 {
                    margin: 0 0 1rem 0;
                    color: #2c3e50;
                    border-bottom: 2px solid #ecf0f1;
                    padding-bottom: 0.5rem;
                }
                
                .recent-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1rem 0;
                    border-bottom: 1px solid #ecf0f1;
                }
                
                .recent-item:last-child {
                    border-bottom: none;
                }
                
                .recent-item-info strong {
                    display: block;
                    color: #2c3e50;
                }
                
                .customer-code {
                    font-size: 0.8rem;
                    color: #7f8c8d;
                }
                
                .recent-item-meta {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                    gap: 0.25rem;
                }
                
                .recent-date {
                    font-size: 0.8rem;
                    color: #95a5a6;
                }
                
                .action-buttons {
                    display: grid;
                    gap: 1rem;
                }
                
                .action-btn {
                    background: #f8f9fa;
                    border: 2px dashed #bdc3c7;
                    padding: 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    text-align: center;
                    color: #2c3e50;
                    font-weight: 600;
                }
                
                .action-btn:hover {
                    background: #3498db;
                    color: white;
                    border-color: #3498db;
                    transform: translateY(-2px);
                }
                
                .action-btn i {
                    display: block;
                    font-size: 2rem;
                    margin-bottom: 0.5rem;
                }
                
                .coming-soon {
                    text-align: center;
                    padding: 4rem 2rem;
                    background: white;
                    border-radius: 10px;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
                }
                
                .customer-detail {
                    padding: 0;
                }
                
                .detail-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                    padding-bottom: 1rem;
                    border-bottom: 2px solid #ecf0f1;
                }
                
                .detail-header h1 {
                    margin: 0;
                    color: #2c3e50;
                }
                
                .header-actions {
                    display: flex;
                    gap: 1rem;
                }
                
                .detail-content {
                    display: grid;
                    gap: 1.5rem;
                }
                
                .detail-card {
                    background: white;
                    padding: 1.5rem;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                
                .detail-card h3 {
                    margin: 0 0 1rem 0;
                    color: #2c3e50;
                    border-bottom: 1px solid #ecf0f1;
                    padding-bottom: 0.5rem;
                }
                
                .detail-card h3 i {
                    color: #3498db;
                    margin-right: 0.5rem;
                }
                
                .detail-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 1rem;
                }
                
                .detail-item {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.75rem 0;
                    border-bottom: 1px solid #f8f9fa;
                }
                
                .detail-item:last-child {
                    border-bottom: none;
                }
                
                .detail-item label {
                    font-weight: 600;
                    color: #7f8c8d;
                }
                
                .detail-item span {
                    color: #2c3e50;
                    text-align: right;
                }
                
                .nav-link.active {
                    background: rgba(255,255,255,0.2);
                    transform: translateY(-2px);
                }
                
                @media (max-width: 768px) {
                    .dashboard-content {
                        grid-template-columns: 1fr;
                    }
                    
                    .stats-grid {
                        grid-template-columns: 1fr;
                    }
                    
                    .detail-header {
                        flex-direction: column;
                        gap: 1rem;
                        align-items: flex-start;
                    }
                    
                    .detail-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    showNotFound(container) {
        container.innerHTML = `
            <div class="not-found">
                <i class="fas fa-exclamation-triangle" style="font-size: 4rem; color: #e74c3c;"></i>
                <h2>Page Not Found</h2>
                <p>The page you're looking for doesn't exist.</p>
                <button class="btn btn-primary" onclick="window.location.hash='#/dashboard'">
                    Go to Dashboard
                </button>
            </div>
        `;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.galaxyCMS = new GalaxyCMS();
});