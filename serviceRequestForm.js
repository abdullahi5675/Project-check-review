// Service Request Form Component
class ServiceRequestForm {
    static currentCustomer = null;

    static init(customer) {
        this.currentCustomer = customer;
        console.log('✅ ServiceRequestForm initialized with customer:', customer);
    }

    static show() {
        // Check if customer data is available
        if (!this.currentCustomer || !this.currentCustomer.id) {
            Helpers.showMessage('Customer information not available. Please refresh the page.', 'error');
            return;
        }

        const formHtml = `
            <div class="form-overlay">
                <div class="form-modal">
                    <div class="form-header">
                        <h3><i class="fas fa-plus-circle"></i> New Service Request</h3>
                        <button class="btn-close" onclick="ServiceRequestForm.hide()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <form id="serviceRequestForm" onsubmit="ServiceRequestForm.handleSubmit(event)">
                        <div class="form-section">
                            <h4>Service Information</h4>
                            
                            <div class="form-group">
                                <label for="service_type">Service Type *</label>
                                <input type="text" id="service_type" name="service_type" 
                                       placeholder="e.g., Fiber Internet Installation, VSAT Setup" required>
                            </div>

                            <div class="form-group">
                                <label for="description">Description *</label>
                                <textarea id="description" name="description" 
                                          placeholder="Please describe your service requirements in detail..." 
                                          rows="4" required></textarea>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label for="priority">Priority</label>
                                    <select id="priority" name="priority">
                                        <option value="low">Low</option>
                                        <option value="medium" selected>Medium</option>
                                        <option value="high">High</option>
                                        <option value="critical">Critical</option>
                                    </select>
                                </div>
                                
                                <div class="form-group">
                                    <label for="business_address">Site Address</label>
                                    <input type="text" id="business_address" name="business_address" 
                                           placeholder="Where is the service needed?">
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h4>Contact Information</h4>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="contact_person">Contact Person *</label>
                                    <input type="text" id="contact_person" name="contact_person" 
                                           placeholder="${this.currentCustomer.contact_person || 'Enter contact person name'}" required>
                                </div>
                                
                                <div class="form-group">
                                    <label for="phone_number">Phone Number *</label>
                                    <input type="tel" id="phone_number" name="phone_number" 
                                           placeholder="${this.currentCustomer.phone_number || 'Enter phone number'}" required>
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="email">Email Address *</label>
                                <input type="email" id="email" name="email" 
                                       placeholder="${this.currentCustomer.email || 'Enter email address'}" required>
                            </div>

                            <div class="form-group">
                                <label for="business_address">Site Address</label>
                                <input type="text" id="business_address" name="business_address" 
                                       placeholder="${this.currentCustomer.business_address || 'Enter business/site address'}">
                            </div>
                        </div>

                        <div class="form-footer">
                            <p><small>* Required fields</small></p>
                        </div>

                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" onclick="ServiceRequestForm.hide()">
                                <i class="fas fa-times"></i> Cancel
                            </button>
                            <button type="submit" class="btn btn-primary" id="submitBtn">
                                <i class="fas fa-paper-plane"></i> Submit Request
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        this.addFormStyles();
        document.body.insertAdjacentHTML('beforeend', formHtml);
        
        // Setup form validation
        this.setupFormValidation();
    }

    static setupFormValidation() {
        const form = document.getElementById('serviceRequestForm');
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    static validateField(field) {
        this.clearFieldError(field);
        
        if (!field.value.trim()) {
            this.showFieldError(field, 'This field is required');
            return false;
        }
        
        if (field.type === 'email' && !Helpers.validateEmail(field.value)) {
            this.showFieldError(field, 'Please enter a valid email address');
            return false;
        }
        
        if (field.type === 'tel' && field.value.length < 10) {
            this.showFieldError(field, 'Please enter a valid phone number');
            return false;
        }
        
        return true;
    }

    static showFieldError(field, message) {
        field.classList.add('error');
        
        let errorElement = field.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            field.parentNode.appendChild(errorElement);
        }
        errorElement.textContent = message;
    }

    static clearFieldError(field) {
        field.classList.remove('error');
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    static async handleSubmit(event) {
        event.preventDefault();
        
        console.log('🔄 Form submission started...');
        
        // Check if customer data is available
        if (!ServiceRequestForm.currentCustomer || !ServiceRequestForm.currentCustomer.id) {
            console.error('❌ No customer data available');
            Helpers.showMessage('Customer information not loaded. Please refresh the page and try again.', 'error');
            return;
        }

        const form = event.target;
        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.innerHTML;
        
        // Validate all fields
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!ServiceRequestForm.validateField(input)) {
                isValid = false;
            }
        });
        
        if (!isValid) {
            Helpers.showMessage('Please fix the errors in the form before submitting.', 'error');
            return;
        }
        
        // Disable submit button
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

        try {
            const formData = new FormData(form);
            const serviceRequestData = {
                customer_id: ServiceRequestForm.currentCustomer.id,
                service_type: formData.get('service_type'),
                department: 'management', // Always route to management first
                priority: formData.get('priority'),
                description: formData.get('description'),
                contact_person: formData.get('contact_person') || ServiceRequestForm.currentCustomer.contact_person,
                phone_number: formData.get('phone_number') || ServiceRequestForm.currentCustomer.phone_number,
                email: formData.get('email') || ServiceRequestForm.currentCustomer.email,
                business_address: formData.get('business_address') || ServiceRequestForm.currentCustomer.business_address
            };
            
            console.log('📤 Submitting service request data:', serviceRequestData);
            
            const response = await ServiceRequestApi.create(serviceRequestData);
            console.log('📥 API Response:', response);
            
            if (response.success) {
                ServiceRequestForm.hide();
                
                // Notify customer portal about new request
                if (typeof CustomerPortal !== 'undefined') {
                    CustomerPortal.onServiceRequestCreated(response.data);
                }
                
                // Show success message with tracking ID
                const trackingId = response.tracking_id || response.data?.tracking_id || 'N/A';
                Helpers.showMessage(`Service request created successfully! Tracking ID: ${trackingId}`);
                
            } else {
                console.error('❌ API returned error:', response);
                const errorMessage = response.message || response.error || 'Failed to create service request';
                Helpers.showMessage(errorMessage, 'error');
            }
            
        } catch (error) {
            console.error('❌ Exception during form submission:', error);
            console.error('❌ Error name:', error.name);
            console.error('❌ Error message:', error.message);
            
            let userMessage = 'An error occurred while submitting the request';
            
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                userMessage = 'Network error: Cannot connect to server. Please check if the backend is running.';
            } else if (error.name === 'SyntaxError') {
                userMessage = 'Server response error. Please try again.';
            }
            
            Helpers.showMessage(userMessage, 'error');
        } finally {
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    }

    static hide() {
        const overlay = document.querySelector('.form-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    static addFormStyles() {
        if (!document.getElementById('service-request-form-styles')) {
            const style = document.createElement('style');
            style.id = 'service-request-form-styles';
            style.textContent = `
                .form-overlay {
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
                    padding: 1rem;
                }
                
                .form-modal {
                    background: white;
                    border-radius: 12px;
                    width: 90%;
                    max-width: 700px;
                    max-height: 90vh;
                    overflow-y: auto;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                    animation: modalSlideIn 0.3s ease;
                }
                
                @keyframes modalSlideIn {
                    from {
                        opacity: 0;
                        transform: translateY(-50px) scale(0.9);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
                
                .form-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.5rem;
                    border-bottom: 1px solid #ecf0f1;
                    background: #f8f9fa;
                    border-radius: 12px 12px 0 0;
                }
                
                .form-header h3 {
                    margin: 0;
                    color: #2c3e50;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                
                .form-header h3 i {
                    color: #3498db;
                }
                
                .btn-close {
                    background: none;
                    border: none;
                    font-size: 1.2rem;
                    cursor: pointer;
                    color: #7f8c8d;
                    padding: 0.5rem;
                    border-radius: 4px;
                    transition: all 0.3s ease;
                }
                
                .btn-close:hover {
                    background: #e74c3c;
                    color: white;
                }
                
                #serviceRequestForm {
                    padding: 1.5rem;
                }
                
                .form-section {
                    margin-bottom: 2rem;
                    padding-bottom: 1.5rem;
                    border-bottom: 1px solid #ecf0f1;
                }
                
                .form-section:last-of-type {
                    border-bottom: none;
                    margin-bottom: 0;
                }
                
                .form-section h4 {
                    margin: 0 0 1rem 0;
                    color: #2c3e50;
                    font-size: 1.1rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                
                .form-section h4:before {
                    content: '';
                    width: 4px;
                    height: 16px;
                    background: #3498db;
                    border-radius: 2px;
                }
                
                .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                }
                
                .form-group {
                    margin-bottom: 1rem;
                    position: relative;
                }
                
                .form-group label {
                    display: block;
                    margin-bottom: 0.5rem;
                    font-weight: 600;
                    color: #2c3e50;
                }
                
                .form-group input,
                .form-group select,
                .form-group textarea {
                    width: 100%;
                    padding: 0.75rem;
                    border: 2px solid #ecf0f1;
                    border-radius: 6px;
                    font-size: 1rem;
                    transition: all 0.3s ease;
                    font-family: inherit;
                }
                
                .form-group input:focus,
                .form-group select:focus,
                .form-group textarea:focus {
                    outline: none;
                    border-color: #3498db;
                    box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
                }
                
                .form-group input.error,
                .form-group select.error,
                .form-group textarea.error {
                    border-color: #e74c3c;
                    box-shadow: 0 0 0 3px rgba(231, 76, 60, 0.1);
                }
                
                /* PLACEHOLDER STYLES - NEW */
                .form-group input::placeholder,
                .form-group textarea::placeholder {
                    color: #95a5a6;
                    font-style: italic;
                    opacity: 0.8;
                }
                
                .form-group input:focus::placeholder,
                .form-group textarea:focus::placeholder {
                    opacity: 0.5;
                }
                
                .field-error {
                    color: #e74c3c;
                    font-size: 0.8rem;
                    margin-top: 0.25rem;
                    font-weight: 500;
                }
                
                .form-footer {
                    margin-bottom: 1rem;
                    text-align: center;
                }
                
                .form-footer small {
                    color: #7f8c8d;
                }
                
                .form-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 1rem;
                    margin-top: 2rem;
                    padding-top: 1.5rem;
                    border-top: 1px solid #ecf0f1;
                }
                
                @media (max-width: 768px) {
                    .form-row {
                        grid-template-columns: 1fr;
                    }
                    
                    .form-actions {
                        flex-direction: column;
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
}

// Make globally available
window.ServiceRequestForm = ServiceRequestForm;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 ServiceRequestForm script loaded');
    // CustomerPortal will initialize the form when it loads
});