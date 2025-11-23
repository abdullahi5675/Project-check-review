import SecurityUtils from '../utils/security.js';

// Customer List Component - Matches your database entity specification
class CustomerList {
    static async render(container) {
        // Show loading state
        container.innerHTML = `
            <div class="table-header">
                <h2><i class="fas fa-users"></i> Customer Management</h2>
                <button class="btn btn-primary" onclick="CustomerForm.show()">
                    <i class="fas fa-plus"></i> Add Customer
                </button>
            </div>
            <div class="loading">Loading customers...</div>
        `;

        try {
            // Fetch customers from API
            const response = await CustomerApi.getCustomers();
            
            if (response.success) {
                this.renderCustomerTable(container, response.data);
            } else {
                container.innerHTML = `
                    <div class="error">
                        <i class="fas fa-exclamation-triangle"></i>
                        Error loading customers: ${SecurityUtils.escapeHtml(response.error)}
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error rendering customer list:', error);
            container.innerHTML = `
                <div class="error">
                    <i class="fas fa-exclamation-triangle"></i>
                    Failed to load customers. Please try again.
                </div>
            `;
        }
    }

    static renderCustomerTable(container, customers) {
        let html = `
            <div class="table-header">
                <h2><i class="fas fa-users"></i> Customer Management</h2>
                <div>
                    <button class="btn btn-primary" onclick="CustomerForm.show()">
                        <i class="fas fa-plus"></i> Add Customer
                    </button>
                    <span class="customer-count">${customers.length} customers</span>
                </div>
            </div>
            
            <div class="table-responsive">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Customer Code</th>
                            <th>Company Name</th>
                            <th>Legal Name</th>
                            <th>Type</th>
                            <th>Industry</th>
                            <th>Status</th>
                            <th>Priority</th>
                            <th>Credit Limit</th>
                            <th>Account Manager</th>
                            <th>Created Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        if (customers.length === 0) {
            html += `
                <tr>
                    <td colspan="11" style="text-align: center; padding: 2rem;">
                        <i class="fas fa-inbox" style="font-size: 3rem; color: #bdc3c7; margin-bottom: 1rem;"></i>
                        <p>No customers found. <a href="javascript:void(0)" onclick="CustomerForm.show()">Add your first customer</a></p>
                    </td>
                </tr>
            `;
        } else {
            customers.forEach(customer => {
                const statusClass = `status-${customer.status}`;
                const priorityClass = `priority-${customer.priority}`;
                
                // Sanitize customer data to prevent XSS
                const sanitizedCustomer = SecurityUtils.sanitizeObject(customer);
                
                html += `
                    <tr>
                        <td><strong>${sanitizedCustomer.customer_code}</strong></td>
                        <td>${sanitizedCustomer.company_name}</td>
                        <td>${sanitizedCustomer.legal_name || 'N/A'}</td>
                        <td>
                            <span class="badge badge-type">${this.formatCustomerType(customer.customer_type)}</span>
                        </td>
                        <td>${sanitizedCustomer.industry || 'N/A'}</td>
                        <td>
                            <span class="status-badge ${statusClass}">
                                <i class="fas ${this.getStatusIcon(customer.status)}"></i>
                                ${SecurityUtils.escapeHtml(customer.status)}
                            </span>
                        </td>
                        <td>
                            <span class="priority-badge ${priorityClass}">
                                ${SecurityUtils.escapeHtml(customer.priority)}
                            </span>
                        </td>
                        <td>${Helpers.formatCurrency(customer.credit_limit || 0)}</td>
                        <td>${customer.account_manager_first_name ? `${SecurityUtils.escapeHtml(customer.account_manager_first_name)} ${SecurityUtils.escapeHtml(customer.account_manager_last_name)}` : 'Not assigned'}</td>
                        <td>${Helpers.formatDate(customer.created_at)}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn btn-sm btn-primary" onclick="CustomerList.viewCustomer('${SecurityUtils.escapeHtml(customer.id)}')" title="View">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn btn-sm btn-success" onclick="CustomerList.editCustomer('${SecurityUtils.escapeHtml(customer.id)}')" title="Edit">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="CustomerList.deleteCustomer('${SecurityUtils.escapeHtml(customer.id)}')" title="Delete">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            });
        }

        html += `</tbody></table></div>`;
        
        // Add CSS for badges
        this.addBadgeStyles();
        container.innerHTML = html;
    }

    static formatCustomerType(type) {
        const typeMap = {
            'individual': 'Individual',
            'corporate': 'Corporate',
            'government': 'Government'
        };
        return typeMap[type] || type;
    }

    static getStatusIcon(status) {
        const iconMap = {
            'prospect': 'fa-user-clock',
            'active': 'fa-user-check',
            'suspended': 'fa-user-slash',
            'terminated': 'fa-user-times',
            'inactive': 'fa-user-minus'
        };
        return iconMap[status] || 'fa-user';
    }

    static addBadgeStyles() {
        if (!document.getElementById('badge-styles')) {
            const style = document.createElement('style');
            style.id = 'badge-styles';
            style.textContent = `
                .badge {
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 0.8rem;
                    font-weight: 600;
                }
                
                .badge-type {
                    background: #e8f4fd;
                    color: #3498db;
                }
                
                .priority-badge {
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 0.8rem;
                    font-weight: 600;
                    text-transform: uppercase;
                }
                
                .priority-low { background: #d4edda; color: #155724; }
                .priority-medium { background: #fff3cd; color: #856404; }
                .priority-high { background: #f8d7da; color: #721c24; }
                .priority-critical { background: #721c24; color: white; }
                
                .action-buttons {
                    display: flex;
                    gap: 5px;
                }
                
                .customer-count {
                    background: #ecf0f1;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    font-size: 0.9rem;
                    margin-left: 1rem;
                }
            `;
            document.head.appendChild(style);
        }
    }

    static async viewCustomer(id) {
        try {
            const response = await CustomerApi.getCustomerById(id);
            if (response.success) {
                // Navigate to customer detail view
                window.location.hash = `#/customers/${encodeURIComponent(id)}`;
            } else {
                console.error('Failed to fetch customer:', response.error);
            }
        } catch (error) {
            console.error('Error viewing customer:', error);
        }
    }

    static async editCustomer(id) {
        try {
            const response = await CustomerApi.getCustomerById(id);
            if (response.success) {
                CustomerForm.show(response.data);
            } else {
                console.error('Failed to fetch customer for editing:', response.error);
            }
        } catch (error) {
            console.error('Error editing customer:', error);
        }
    }

    static async deleteCustomer(id) {
        try {
            if (confirm('Are you sure you want to delete this customer?')) {
                const response = await CustomerApi.deleteCustomer(id);
                if (response.success) {
                    // Refresh the customer list
                    const container = document.getElementById('content');
                    this.render(container);
                } else {
                    console.error('Failed to delete customer:', response.error);
                }
            }
        } catch (error) {
            console.error('Error deleting customer:', error);
        }
    }
}