import SecurityUtils from '../utils/security.js';

// Customer Form Component - Matches your exact database specification
class CustomerForm {
    static show(customerData = null) {
        const isEdit = customerData !== null;
        
        // Sanitize customer data if provided
        const sanitizedData = customerData ? SecurityUtils.sanitizeObject(customerData) : null;
        
        const formHtml = `
            <div class="form-overlay">
                <div class="form-modal">
                    <div class="form-header">
                        <h3>${isEdit ? 'Edit Customer' : 'Add New Customer'}</h3>
                        <button class="btn-close" onclick="CustomerForm.hide()">&times;</button>
                    </div>
                    
                    <form id="customerForm" onsubmit="CustomerForm.handleSubmit(event)">
                        <input type="hidden" id="customerId" value="${sanitizedData?.id || ''}">
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="customer_code">Customer Code *</label>
                                <input type="text" id="customer_code" name="customer_code" 
                                       value="${sanitizedData?.customer_code || Helpers.generateCustomerCode()}" 
                                       ${isEdit ? 'readonly' : ''} required>
                            </div>
                            
                            <div class="form-group">
                                <label for="company_name">Company Name *</label>
                                <input type="text" id="company_name" name="company_name" 
                                       value="${sanitizedData?.company_name || ''}" required>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="legal_name">Legal Name</label>
                            <input type="text" id="legal_name" name="legal_name" 
                                   value="${sanitizedData?.legal_name || ''}">
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="customer_type">Customer Type *</label>
                                <select id="customer_type" name="customer_type" required>
                                    <option value="">Select Type</option>
                                    <option value="individual" ${sanitizedData?.customer_type === 'individual' ? 'selected' : ''}>Individual</option>
                                    <option value="corporate" ${sanitizedData?.customer_type === 'corporate' ? 'selected' : ''}>Corporate</option>
                                    <option value="government" ${sanitizedData?.customer_type === 'government' ? 'selected' : ''}>Government</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="industry">Industry</label>
                                <input type="text" id="industry" name="industry" 
                                       value="${sanitizedData?.industry || ''}">
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="registration_number">Registration Number</label>
                                <input type="text" id="registration_number" name="registration_number" 
                                       value="${sanitizedData?.registration_number || ''}">
                            </div>
                            
                            <div class="form-group">
                                <label for="tax_id">Tax ID</label>
                                <input type="text" id="tax_id" name="tax_id" 
                                       value="${sanitizedData?.tax_id || ''}">
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="website">Website</label>
                            <input type="url" id="website" name="website" 
                                   value="${sanitizedData?.website ? SecurityUtils.sanitizeUrl(sanitizedData.website) : ''}">
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="status">Status</label>
                                <select id="status" name="status">
                                    <option value="prospect" ${sanitizedData?.status === 'prospect' ? 'selected' : ''}>Prospect</option>
                                    <option value="active" ${sanitizedData?.status === 'active' ? 'selected' : ''}>Active</option>
                                    <option value="suspended" ${sanitizedData?.status === 'suspended' ? 'selected' : ''}>Suspended</option>
                                    <option value="terminated" ${sanitizedData?.status === 'terminated' ? 'selected' : ''}>Terminated</option>
                                    <option value="inactive" ${sanitizedData?.status === 'inactive' ? 'selected' : ''}>Inactive</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="priority">Priority</label>
                                <select id="priority" name="priority">
                                    <option value="low" ${sanitizedData?.priority === 'low' ? 'selected' : ''}>Low</option>
                                    <option value="medium" ${sanitizedData?.priority === 'medium' ? 'selected' : ''}>Medium</option>
                                    <option value="high" ${sanitizedData?.priority === 'high' ? 'selected' : ''}>High</option>
                                    <option value="critical" ${sanitizedData?.priority === 'critical' ? 'selected' : ''}>Critical</option>
                                </select>
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="credit_limit">Credit Limit (₦)</label>
                                <input type="number" id="credit_limit" name="credit_limit" 
                                       value="${sanitizedData?.credit_limit || 0}" step="0.01" min="0">
                            </div>
                            
                            <div class="form-group">
                                <label for="payment_terms">Payment Terms (Days)</label>
                                <input type="number" id="payment_terms" name="payment_terms" 
                                       value="${sanitizedData?.payment_terms || 30}" min="0">
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="currency">Currency</label>
                                <select id="currency" name="currency">
                                    <option value="NGN" ${sanitizedData?.currency === 'NGN' ? 'selected' : ''}>NGN - Nigerian Naira</option>
                                    <option value="USD" ${sanitizedData?.currency === 'USD' ? 'selected' : ''}>USD - US Dollar</option>
                                    <option value="EUR" ${sanitizedData?.currency === 'EUR' ? 'selected' : ''}>EUR - Euro</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="timezone">Timezone</label>
                                <select id="timezone" name="timezone">
                                    <option value="Africa/Lagos" ${sanitizedData?.timezone === 'Africa/Lagos' ? 'selected' : ''}>Africa/Lagos</option>
                                    <option value="UTC" ${sanitizedData?.timezone === 'UTC' ? 'selected' : ''}>UTC</option>
                                </select>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="language">Language</label>
                            <select id="language" name="language">
                                <option value="en" ${sanitizedData?.language === 'en' ? 'selected' : ''}>English</option>
                                <option value="fr" ${sanitizedData?.language === 'fr' ? 'selected' : ''}>French</option>
                            </select>
                        </div>

                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="CustomerForm.hide()">Cancel</button>
                            <button type="submit" class="btn btn-primary">
                                ${isEdit ? 'Update Customer' : 'Create Customer'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Add form styles if not already added
        this.addFormStyles();
        
        document.body.insertAdjacentHTML('beforeend', formHtml);
    }

    static addFormStyles() {
        if (!document.getElementById('form-styles')) {
            const style = document.createElement('style');
            style.id = 'form-styles';
            style.textContent = `
                .form-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
                
                .form-modal {
                    background: white;
                    border-radius: 10px;
                    width: 90%;
                    max-width: 800px;
                    max-height: 90vh;
                    overflow-y: auto;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                }
                
                .form-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.5rem;
                    border-bottom: 1px solid #ecf0f1;
                    background: #f8f9fa;
                }
                
                .form-header h3 {
                    margin: 0;
                    color: #2c3e50;
                }
                
                .btn-close {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: #7f8c8d;
                }
                
                .btn-close:hover {
                    color: #e74c3c;
                }
                
                #customerForm {
                    padding: 1.5rem;
                }
                
                .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                }
                
                .form-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 1rem;
                    margin-top: 2rem;
                    padding-top: 1rem;
                    border-top: 1px solid #ecf0f1;
                }
                
                .btn-secondary {
                    background: #95a5a6;
                    color: white;
                }
                
                .btn-secondary:hover {
                    background: #7f8c8d;
                }
                
                @media (max-width: 768px) {
                    .form-row {
                        grid-template-columns: 1fr;
                    }
                    
                    .form-modal {
                        width: 95%;
                        margin: 1rem;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    static hide() {
        const overlay = document.querySelector('.form-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    static async handleSubmit(event) {
        event.preventDefault();
        
        try {
            const form = event.target;
            const formData = new FormData(form);
            const customerData = {};
            
            // Convert form data to object with validation
            for (let [key, value] of formData.entries()) {
                // Validate input
                if (!SecurityUtils.validateInput(value)) {
                    throw new Error(`Invalid input detected in ${key}`);
                }
                
                if (key === 'credit_limit' || key === 'payment_terms') {
                    customerData[key] = parseFloat(value) || 0;
                } else {
                    customerData[key] = value;
                }
            }
            
            const customerId = document.getElementById('customerId').value;
            let response;
            
            if (customerId) {
                // Update existing customer
                response = await CustomerApi.updateCustomer(customerId, customerData);
            } else {
                // Create new customer
                response = await CustomerApi.createCustomer(customerData);
            }
            
            if (response.success) {
                this.hide();
                
                // Refresh customer list if we're on the customers page
                const container = document.getElementById('content');
                if (window.location.hash === '#/customers') {
                    CustomerList.render(container);
                }
            } else {
                console.error('Failed to save customer:', response.error);
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('Error: ' + error.message);
        }
    }
}