// Customer Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    const actionBtns = document.querySelectorAll('.action-btn');
    const requestServiceBtns = document.querySelectorAll('.request-service');
    const supportForm = document.querySelector('.support-form');

    // Sidebar Toggle
    sidebarToggle.addEventListener('click', function() {
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('expanded');
    });

    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Get target page
            const targetPage = this.getAttribute('data-page');
            showPage(targetPage);
        });
    });

    // Quick Action Buttons
    actionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetPage = this.getAttribute('data-page');
            
            // Update navigation
            navItems.forEach(nav => nav.classList.remove('active'));
            const targetNav = document.querySelector(`[data-page="${targetPage}"]`);
            if (targetNav) {
                targetNav.classList.add('active');
            }
            
            showPage(targetPage);
        });
    });

    // Service Request Buttons
    requestServiceBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const serviceType = this.getAttribute('data-service');
            requestService(serviceType);
        });
    });

    // Support Form Submission
    if (supportForm) {
        supportForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitSupportTicket(this);
        });
    }

    // Show Page Function
    function showPage(pageId) {
        // Hide all pages
        pages.forEach(page => page.classList.remove('active'));
        
        // Show target page
        const targetPage = document.getElementById(`${pageId}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
            
            // Load page-specific data
            if (pageId === 'requests') {
                loadMyRequests();
            }
        }
    }

    // Service Request Function
    function requestService(serviceType) {
        // Create modal or form for service request
        const modal = createServiceRequestModal(serviceType);
        document.body.appendChild(modal);
        
        // Show modal
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
    }

    // Create Service Request Modal
    function createServiceRequestModal(serviceType) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Request ${getServiceName(serviceType)}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <form class="service-request-form">
                        <div class="form-group">
                            <label>Service Type</label>
                            <input type="text" value="${getServiceName(serviceType)}" readonly>
                        </div>
                        <div class="form-group">
                            <label>Business Name</label>
                            <input type="text" placeholder="Enter your business name" required>
                        </div>
                        <div class="form-group">
                            <label>Contact Person</label>
                            <input type="text" placeholder="Enter contact person name" required>
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <input type="tel" placeholder="Enter phone number" required>
                        </div>
                        <div class="form-group">
                            <label>Email Address</label>
                            <input type="email" placeholder="Enter email address" required>
                        </div>
                        <div class="form-group">
                            <label>Service Address</label>
                            <textarea rows="3" placeholder="Enter the address where service is needed" required></textarea>
                        </div>
                        <div class="form-group">
                            <label>Preferred Date</label>
                            <input type="date" required>
                        </div>
                        <div class="form-group">
                            <label>Additional Requirements</label>
                            <textarea rows="4" placeholder="Any specific requirements or notes..."></textarea>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary modal-cancel">Cancel</button>
                            <button type="submit" class="btn btn-primary">Submit Request</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Add modal styles
        const style = document.createElement('style');
        style.textContent = `
            .modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            .modal.active {
                opacity: 1;
                visibility: visible;
            }
            .modal-content {
                background: white;
                border-radius: 12px;
                width: 90%;
                max-width: 600px;
                max-height: 90vh;
                overflow-y: auto;
                transform: translateY(-20px);
                transition: transform 0.3s ease;
            }
            .modal.active .modal-content {
                transform: translateY(0);
            }
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px 24px;
                border-bottom: 1px solid #e9ecef;
            }
            .modal-header h3 {
                color: #2c3e50;
                margin: 0;
            }
            .modal-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: #7f8c8d;
                padding: 4px;
            }
            .modal-body {
                padding: 24px;
            }
            .form-actions {
                display: flex;
                gap: 12px;
                justify-content: flex-end;
                margin-top: 20px;
            }
            .btn-secondary {
                background: #6c757d;
                color: white;
            }
            .btn-secondary:hover {
                background: #5a6268;
            }
            .payment-options {
                display: flex;
                gap: 1rem;
                margin: 1rem 0;
            }
            .payment-option {
                flex: 1;
                border: 2px solid #e9ecef;
                border-radius: 8px;
                padding: 1rem;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            .payment-option:has(input:checked) {
                border-color: #3498db;
                background: #f8f9ff;
            }
            .payment-option input[type="radio"] {
                display: none;
            }
            .payment-option label {
                cursor: pointer;
                display: block;
            }
            .payment-option .amount {
                font-size: 1.5rem;
                font-weight: bold;
                color: #2c3e50;
                margin: 0.5rem 0;
            }
            .gateway-content {
                margin-top: 1.5rem;
            }
            .form-row {
                display: flex;
                gap: 1rem;
            }
            .form-row .form-group {
                flex: 1;
            }
            .btn-block {
                width: 100%;
                margin-top: 1rem;
            }
            .bank-details, .ussd-options, .mobile-money-options {
                background: #f8f9fa;
                padding: 1rem;
                border-radius: 6px;
                margin: 1rem 0;
            }
            .ussd-bank, .mm-option {
                margin-bottom: 1rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid #dee2e6;
            }
            .ussd-bank:last-child, .mm-option:last-child {
                border-bottom: none;
                margin-bottom: 0;
            }
            .transfer-confirmation {
                text-align: center;
                margin-top: 1rem;
            }
            .payment-summary {
                background: #e8f4fd;
                padding: 1rem;
                border-radius: 6px;
                margin-bottom: 1rem;
            }
        `;
        document.head.appendChild(style);

        // Add event listeners
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('.modal-cancel');
        const form = modal.querySelector('.service-request-form');

        closeBtn.addEventListener('click', () => closeModal(modal));
        cancelBtn.addEventListener('click', () => closeModal(modal));
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            submitServiceRequest(this, serviceType);
            closeModal(modal);
        });

        // Close on backdrop click
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal(modal);
            }
        });

        return modal;
    }

    // Close Modal Function
    function closeModal(modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.remove();
        }, 300);
    }

    // Get Service Name
    function getServiceName(serviceType) {
        const serviceNames = {
            'fiber-internet': 'Fiber Internet Installation',
            'business-internet': 'Business Internet Package',
            'network-setup': 'Network Design & Setup',
            'network-upgrade': 'Network Infrastructure Upgrade'
        };
        return serviceNames[serviceType] || 'Service Request';
    }

    // Submit Service Request
    function submitServiceRequest(form, serviceType) {
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;

        // Get and validate form data
        const businessName = form.querySelector('input[placeholder*="business name"]').value.trim();
        const contactPerson = form.querySelector('input[placeholder*="contact person"]').value.trim();
        const phone = form.querySelector('input[type="tel"]').value.trim();
        const email = form.querySelector('input[type="email"]').value.trim();
        const address = form.querySelector('textarea[placeholder*="address"]').value.trim();
        
        // Basic validation
        if (!businessName || !contactPerson || !phone || !email || !address) {
            alert('Please fill in all required fields');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            return;
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            return;
        }
        
        const requestData = {
            id: 'SR-' + Date.now(),
            serviceType: getServiceName(serviceType),
            businessName: businessName,
            contactPerson: contactPerson,
            phone: phone,
            email: email,
            address: address,
            preferredDate: form.querySelector('input[type="date"]').value,
            requirements: form.querySelector('textarea[placeholder*="requirements"]').value.trim() || 'None',
            status: 'pending_approval',
            department: 'management',
            priority: 'medium',
            createdAt: new Date().toISOString(),
            amount: getServiceAmount(serviceType)
        };

        // Add timeline and routing info
        requestData.timeline = [{
            status: 'submitted',
            timestamp: new Date().toISOString(),
            message: 'Service request submitted and sent to management for approval'
        }];
        requestData.lastUpdated = new Date().toISOString();
        requestData.paymentStatus = 'pending';

        // Store request in localStorage with error handling
        try {
            let requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
            requests.push(requestData);
            localStorage.setItem('serviceRequests', JSON.stringify(requests));
        } catch (error) {
            console.error('Error saving request:', error);
            alert('Error saving request. Please try again.');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            return;
        }

        // Route to departments and send notifications
        routeRequestToDepartments(requestData);

        setTimeout(() => {
            // Reset form
            form.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            // Show payment modal immediately
            showPaymentModal(requestData);
            
            // Update dashboard stats
            updateDashboardStats();
            
            // Show success notification
            showNotification(`Request ${requestData.id} submitted successfully! Your request is now pending management approval.`, 'success');
        }, 1000);
    }

    // Get Department by Service
    function getDepartmentByService(serviceType) {
        const departmentMap = {
            'fiber-internet': 'network',
            'business-internet': 'network',
            'network-setup': 'network',
            'network-upgrade': 'network'
        };
        return departmentMap[serviceType] || 'network';
    }

    // Get Service Amount
    function getServiceAmount(serviceType) {
        const amounts = {
            'fiber-internet': 50000,
            'business-internet': 75000,
            'network-setup': 100000,
            'network-upgrade': 75000
        };
        return amounts[serviceType] || 50000;
    }

    // Show Payment Modal with Full/Half Payment Options
    function showPaymentModal(requestData) {
        const totalAmount = requestData.amount;
        const halfPayment = Math.floor(totalAmount * 0.5); // 50% option
        const fullPayment = totalAmount; // 100% option

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Service Payment - ${requestData.id}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="payment-breakdown">
                        <h4>Payment Options</h4>
                        <div class="payment-item">
                            <span>Service: ${requestData.serviceType}</span>
                            <span>Total: ₦${totalAmount.toLocaleString()}</span>
                        </div>
                        <div class="payment-options">
                            <div class="payment-option">
                                <input type="radio" id="halfPayment" name="paymentOption" value="half" checked>
                                <label for="halfPayment">
                                    <h5>Half Payment (50%)</h5>
                                    <div class="amount">₦${halfPayment.toLocaleString()}</div>
                                    <p>Pay remaining 50% after service completion</p>
                                </label>
                            </div>
                            <div class="payment-option">
                                <input type="radio" id="fullPayment" name="paymentOption" value="full">
                                <label for="fullPayment">
                                    <h5>Full Payment (100%)</h5>
                                    <div class="amount">₦${fullPayment.toLocaleString()}</div>
                                    <p>Pay complete amount now</p>
                                </label>
                            </div>
                        </div>
                    </div>
                    <form class="payment-form">
                        <div class="form-group">
                            <label>Payment Method</label>
                            <select id="paymentMethod" required>
                                <option value="">Select Payment Method</option>
                                <option value="card">Debit/Credit Card</option>
                                <option value="bank_transfer">Bank Transfer</option>
                                <option value="ussd">USSD Code</option>
                                <option value="mobile_money">Mobile Money</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Amount to Pay</label>
                            <input type="number" id="paymentAmount" value="${halfPayment}" readonly>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary payment-later">Pay Later</button>
                            <button type="submit" class="btn btn-primary">Proceed to Payment</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Add event listeners
        const closeBtn = modal.querySelector('.modal-close');
        const laterBtn = modal.querySelector('.payment-later');
        const form = modal.querySelector('.payment-form');
        const halfRadio = modal.querySelector('#halfPayment');
        const fullRadio = modal.querySelector('#fullPayment');
        const amountInput = modal.querySelector('#paymentAmount');

        // Update amount when payment option changes
        halfRadio.addEventListener('change', () => {
            if (halfRadio.checked) {
                amountInput.value = halfPayment;
            }
        });
        
        fullRadio.addEventListener('change', () => {
            if (fullRadio.checked) {
                amountInput.value = fullPayment;
            }
        });

        closeBtn.addEventListener('click', () => {
            closeModal(modal);
            showNotification('Service request submitted! You can make payment later from your dashboard.', 'success');
        });
        
        laterBtn.addEventListener('click', () => {
            closeModal(modal);
            showNotification('Service request submitted! You can make payment later from your dashboard.', 'success');
        });
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const paymentMethod = modal.querySelector('#paymentMethod').value;
            const paymentOption = modal.querySelector('input[name="paymentOption"]:checked').value;
            const amount = parseInt(amountInput.value);
            
            if (!paymentMethod) {
                alert('Please select a payment method');
                return;
            }
            
            closeModal(modal);
            showPaymentGateway(requestData, paymentMethod, amount, paymentOption);
        });

        document.body.appendChild(modal);
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
    }

    // Show Payment Gateway
    function showPaymentGateway(requestData, paymentMethod, amount, paymentOption) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        
        let gatewayContent = '';
        
        if (paymentMethod === 'card') {
            gatewayContent = `
                <h4>Card Payment</h4>
                <form class="gateway-form">
                    <div class="form-group">
                        <label>Card Number</label>
                        <input type="text" placeholder="1234 5678 9012 3456" maxlength="19" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Expiry Date</label>
                            <input type="text" placeholder="MM/YY" maxlength="5" required>
                        </div>
                        <div class="form-group">
                            <label>CVV</label>
                            <input type="text" placeholder="123" maxlength="3" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Cardholder Name</label>
                        <input type="text" placeholder="John Doe" required>
                    </div>
                    <button type="submit" class="btn btn-primary btn-block">Pay ₦${amount.toLocaleString()}</button>
                </form>
            `;
        } else if (paymentMethod === 'bank_transfer') {
            gatewayContent = `
                <h4>Bank Transfer</h4>
                <div class="bank-details">
                    <p><strong>Bank Name:</strong> First Bank Nigeria</p>
                    <p><strong>Account Name:</strong> Galaxy ITT Limited</p>
                    <p><strong>Account Number:</strong> 2034567890</p>
                    <p><strong>Amount:</strong> ₦${amount.toLocaleString()}</p>
                    <p><strong>Reference:</strong> ${requestData.id}</p>
                </div>
                <div class="transfer-confirmation">
                    <p>After making the transfer, click confirm below:</p>
                    <button class="btn btn-primary btn-block" onclick="confirmBankTransfer('${requestData.id}', ${amount}, '${paymentOption}')">Confirm Transfer</button>
                </div>
            `;
        } else if (paymentMethod === 'ussd') {
            gatewayContent = `
                <h4>USSD Payment</h4>
                <div class="ussd-options">
                    <div class="ussd-bank">
                        <h5>GTBank</h5>
                        <p>Dial: <strong>*737*1*${amount}*2034567890#</strong></p>
                    </div>
                    <div class="ussd-bank">
                        <h5>Access Bank</h5>
                        <p>Dial: <strong>*901*1*${amount}*2034567890#</strong></p>
                    </div>
                    <div class="ussd-bank">
                        <h5>Zenith Bank</h5>
                        <p>Dial: <strong>*966*1*${amount}*2034567890#</strong></p>
                    </div>
                </div>
                <p>Reference: <strong>${requestData.id}</strong></p>
                <button class="btn btn-primary btn-block" onclick="confirmUSSDPayment('${requestData.id}', ${amount}, '${paymentOption}')">Confirm Payment</button>
            `;
        } else if (paymentMethod === 'mobile_money') {
            gatewayContent = `
                <h4>Mobile Money</h4>
                <div class="mobile-money-options">
                    <div class="mm-option">
                        <h5>MTN Mobile Money</h5>
                        <p>Send ₦${amount.toLocaleString()} to: <strong>08012345678</strong></p>
                    </div>
                    <div class="mm-option">
                        <h5>Airtel Money</h5>
                        <p>Send ₦${amount.toLocaleString()} to: <strong>08087654321</strong></p>
                    </div>
                </div>
                <p>Reference: <strong>${requestData.id}</strong></p>
                <button class="btn btn-primary btn-block" onclick="confirmMobileMoneyPayment('${requestData.id}', ${amount}, '${paymentOption}')">Confirm Payment</button>
            `;
        }
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Payment Gateway</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="payment-summary">
                        <p><strong>Service:</strong> ${requestData.serviceType}</p>
                        <p><strong>Amount:</strong> ₦${amount.toLocaleString()}</p>
                        <p><strong>Request ID:</strong> ${requestData.id}</p>
                    </div>
                    <div class="gateway-content">
                        ${gatewayContent}
                    </div>
                </div>
            </div>
        `;
        
        const closeBtn = modal.querySelector('.modal-close');
        closeBtn.addEventListener('click', () => closeModal(modal));
        
        // Handle card form submission
        const cardForm = modal.querySelector('.gateway-form');
        if (cardForm) {
            cardForm.addEventListener('submit', function(e) {
                e.preventDefault();
                processCardPayment(requestData, amount, paymentOption);
                closeModal(modal);
            });
        }
        
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);
    }
    
    // Process Card Payment
    function processCardPayment(requestData, amount, paymentOption) {
        showNotification('Processing card payment...', 'info');
        
        setTimeout(() => {
            completePayment(requestData.id, amount, paymentOption, 'card');
        }, 3000);
    }
    
    // Confirm Bank Transfer
    function confirmBankTransfer(requestId, amount, paymentOption) {
        showNotification('Verifying bank transfer...', 'info');
        
        setTimeout(() => {
            completePayment(requestId, amount, paymentOption, 'bank_transfer');
        }, 2000);
    }
    
    // Confirm USSD Payment
    function confirmUSSDPayment(requestId, amount, paymentOption) {
        showNotification('Verifying USSD payment...', 'info');
        
        setTimeout(() => {
            completePayment(requestId, amount, paymentOption, 'ussd');
        }, 2000);
    }
    
    // Confirm Mobile Money Payment
    function confirmMobileMoneyPayment(requestId, amount, paymentOption) {
        showNotification('Verifying mobile money payment...', 'info');
        
        setTimeout(() => {
            completePayment(requestId, amount, paymentOption, 'mobile_money');
        }, 2000);
    }
    
    // Complete Payment
    function completePayment(requestId, amount, paymentOption, method) {
        let requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const requestIndex = requests.findIndex(r => r.id === requestId);
        
        if (requestIndex !== -1) {
            const request = requests[requestIndex];
            
            if (paymentOption === 'full') {
                requests[requestIndex].paidAmount = request.amount;
                requests[requestIndex].paymentStatus = 'paid';
                requests[requestIndex].paymentMethod = method;
            } else {
                requests[requestIndex].paidAmount = amount;
                requests[requestIndex].paymentStatus = 'partial';
                requests[requestIndex].paymentMethod = method;
            }
            
            requests[requestIndex].timeline.push({
                status: 'payment_received',
                timestamp: new Date().toISOString(),
                message: `Payment of ₦${amount.toLocaleString()} received via ${method}`
            });
            
            localStorage.setItem('serviceRequests', JSON.stringify(requests));
            
            const remainingAmount = request.amount - amount;
            if (remainingAmount > 0) {
                showNotification(`Payment of ₦${amount.toLocaleString()} completed! Remaining balance: ₦${remainingAmount.toLocaleString()}`, 'success');
            } else {
                showNotification(`Full payment of ₦${amount.toLocaleString()} completed successfully!`, 'success');
            }
            
            updateDashboardStats();
        }
    }

    // Submit Support Ticket
    function submitSupportTicket(form) {
        const formData = new FormData(form);
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;

        // Create support ticket
        const ticket = {
            id: 'TICKET-' + Date.now(),
            subject: formData.get('issueType') || 'Support Request',
            customerName: 'Current Customer', // In real app, get from session
            email: 'customer@example.com', // In real app, get from session
            priority: formData.get('priority') || 'medium',
            description: formData.get('description'),
            status: 'open',
            department: 'support',
            createdAt: new Date().toISOString(),
            timeline: [{
                status: 'submitted',
                timestamp: new Date().toISOString(),
                message: 'Support ticket submitted'
            }]
        };
        
        // Store ticket
        let tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        tickets.push(ticket);
        localStorage.setItem('supportTickets', JSON.stringify(tickets));
        
        // Route to support department only (no billing for support tickets)
        createDepartmentNotification(ticket, 'support');
        
        setTimeout(() => {
            // Show success message
            showNotification('Support ticket submitted successfully! Our team will respond within 2 hours.', 'success');
            
            // Reset form
            form.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }, 1500);
    }

    // Show Notification
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                <span>${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;

        // Add notification styles
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                top: 80px;
                right: 20px;
                background: white;
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.15);
                z-index: 3000;
                transform: translateX(100%);
                transition: transform 0.3s ease;
                max-width: 400px;
            }
            .notification.show {
                transform: translateX(0);
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 16px 20px;
            }
            .notification-success {
                border-left: 4px solid #27ae60;
            }
            .notification-success i {
                color: #27ae60;
            }
            .notification-close {
                background: none;
                border: none;
                font-size: 1.2rem;
                cursor: pointer;
                color: #7f8c8d;
                margin-left: auto;
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // Auto hide after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 5000);

        // Close button
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        });
    }

    // Load My Requests
    function loadMyRequests() {
        const requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const container = document.getElementById('myRequestsList');
        
        if (requests.length === 0) {
            container.innerHTML = '<div class="no-requests">No service requests found. <button class="btn btn-primary" onclick="requestService(\'fiber-internet\')">Create New Request</button></div>';
            return;
        }
        
        container.innerHTML = requests.map(req => {
            const paidAmount = req.paidAmount || 0;
            const remainingAmount = req.amount - paidAmount;
            const paymentProgress = (paidAmount / req.amount) * 100;
            
            return `
            <div class="request-card ${req.status}">
                <div class="request-header">
                    <h4>${req.id} - ${req.serviceType}</h4>
                    <span class="status ${req.status}">${req.status.replace('_', ' ').toUpperCase()}</span>
                </div>
                <div class="request-details">
                    <p><strong>Business:</strong> ${req.businessName}</p>
                    <p><strong>Contact:</strong> ${req.contactPerson}</p>
                    <p><strong>Submitted:</strong> ${new Date(req.createdAt).toLocaleDateString()}</p>
                    <p><strong>Total Amount:</strong> ₦${req.amount.toLocaleString()}</p>
                    <p><strong>Paid:</strong> ₦${paidAmount.toLocaleString()}</p>
                    ${remainingAmount > 0 ? `<p><strong>Remaining:</strong> ₦${remainingAmount.toLocaleString()}</p>` : ''}
                    ${req.assignedTo ? `<p><strong>Assigned To:</strong> ${req.assignedTo}</p>` : ''}
                    <div class="payment-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${paymentProgress}%"></div>
                        </div>
                        <span class="progress-text">${paymentProgress.toFixed(0)}% Paid</span>
                    </div>
                </div>
                <div class="request-actions">
                    <button class="btn btn-primary" onclick="trackRequest('${req.id}')">Track Progress</button>
                    <button class="btn btn-secondary" onclick="viewRequestDetails('${req.id}')">View Details</button>
                    ${remainingAmount > 0 && req.status === 'completed' ? 
                        `<button class="btn btn-success" onclick="payRemaining('${req.id}')">Pay Remaining</button>` : ''}
                </div>
            </div>
        `}).join('');
    }
    
    // View request details
    function viewRequestDetails(requestId) {
        const requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const request = requests.find(r => r.id === requestId);
        
        if (request) {
            const timeline = request.timeline || [];
            const timelineText = timeline.map(t => 
                `${new Date(t.timestamp).toLocaleString()}: ${t.message}`
            ).join('\n');
            
            alert(`Request Details:\n\nID: ${request.id}\nService: ${request.serviceType}\nBusiness: ${request.businessName}\nContact: ${request.contactPerson}\nPhone: ${request.phone}\nEmail: ${request.email}\nAddress: ${request.address}\nStatus: ${request.status}\nAmount: ₦${request.amount.toLocaleString()}\nPaid: ₦${(request.paidAmount || 0).toLocaleString()}\n\nTimeline:\n${timelineText}`);
        }
    }
    
    // Pay remaining amount
    function payRemaining(requestId) {
        const requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const request = requests.find(r => r.id === requestId);
        
        if (request) {
            const remainingAmount = request.amount - (request.paidAmount || 0);
            showFinalPaymentModal(request, remainingAmount);
        }
    }
    
    // Show final payment modal
    function showFinalPaymentModal(request, amount) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Final Payment - ${request.id}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="payment-summary">
                        <h4>Payment Summary</h4>
                        <div class="payment-item">
                            <span>Service: ${request.serviceType}</span>
                        </div>
                        <div class="payment-item">
                            <span>Remaining Amount:</span>
                            <span>₦${amount.toLocaleString()}</span>
                        </div>
                    </div>
                    <form class="payment-form">
                        <div class="form-group">
                            <label>Payment Method</label>
                            <select required>
                                <option value="">Select Payment Method</option>
                                <option value="bank_transfer">Bank Transfer</option>
                                <option value="card">Debit/Credit Card</option>
                                <option value="ussd">USSD Code</option>
                                <option value="mobile_money">Mobile Money</option>
                            </select>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary modal-cancel">Cancel</button>
                            <button type="submit" class="btn btn-primary">Pay ₦${amount.toLocaleString()}</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('.modal-cancel');
        const form = modal.querySelector('.payment-form');
        
        closeBtn.addEventListener('click', () => closeModal(modal));
        cancelBtn.addEventListener('click', () => closeModal(modal));
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            processFinalPayment(request.id, amount);
            closeModal(modal);
        });
        
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);
    }
    
    // Process final payment
    function processFinalPayment(requestId, amount) {
        showNotification('Processing final payment...', 'info');
        
        setTimeout(() => {
            let requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
            const requestIndex = requests.findIndex(r => r.id === requestId);
            
            if (requestIndex !== -1) {
                requests[requestIndex].paidAmount = requests[requestIndex].amount;
                requests[requestIndex].paymentStatus = 'paid';
                requests[requestIndex].timeline.push({
                    status: 'payment_completed',
                    timestamp: new Date().toISOString(),
                    message: `Final payment of ₦${amount.toLocaleString()} completed`
                });
                
                localStorage.setItem('serviceRequests', JSON.stringify(requests));
                
                showNotification(`Final payment of ₦${amount.toLocaleString()} completed successfully!`, 'success');
                loadMyRequests();
                updateDashboardStats();
            }
        }, 2000);
    }

    // Update Dashboard Stats
    function updateDashboardStats() {
        const requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        
        // Update pending requests count
        const pendingCount = requests.filter(r => r.status === 'pending' || r.status === 'in_progress').length;
        const pendingElement = document.querySelector('.stat-card:nth-child(2) .stat-number');
        if (pendingElement) {
            pendingElement.textContent = pendingCount;
        }
        
        // Update total requests count
        const totalElement = document.querySelector('.stat-card:nth-child(1) .stat-number');
        if (totalElement) {
            totalElement.textContent = requests.length;
        }
        
        // Update outstanding balance
        const outstanding = requests.reduce((sum, req) => {
            const remaining = req.amount - (req.paidAmount || 0);
            return sum + remaining;
        }, 0);
        const balanceElement = document.querySelector('.stat-card:nth-child(3) .stat-number');
        if (balanceElement) {
            balanceElement.textContent = `₦${outstanding.toLocaleString()}`;
        }
        
        // Update balance in billing page
        const dashboardBalance = document.querySelector('.balance-amount');
        if (dashboardBalance) {
            dashboardBalance.textContent = `₦${outstanding.toLocaleString()}`;
        }
    }

    // Show Profile Page
    function showProfile() {
        // Remove active class from all nav items
        navItems.forEach(nav => nav.classList.remove('active'));
        
        // Show profile page
        showPage('profile');
    }

    // Show Settings Page
    function showSettings() {
        // Remove active class from all nav items
        navItems.forEach(nav => nav.classList.remove('active'));
        
        // Show settings page
        showPage('settings');
    }

    // Make Payment Function
    function makePayment() {
        const modal = createPaymentModal();
        document.body.appendChild(modal);
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
    }

    // Create Payment Modal
    function createPaymentModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Make Payment</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="payment-summary">
                        <h4>Payment Summary</h4>
                        <div class="payment-item">
                            <span>Outstanding Balance:</span>
                            <span>₦25,000</span>
                        </div>
                        <div class="payment-item total">
                            <span>Total Amount:</span>
                            <span>₦25,000</span>
                        </div>
                    </div>
                    <form class="payment-form">
                        <div class="form-group">
                            <label>Payment Method</label>
                            <select id="paymentMethod" required>
                                <option value="">Select Payment Method</option>
                                <option value="bank_transfer">Bank Transfer</option>
                                <option value="card">Debit/Credit Card</option>
                                <option value="ussd">USSD Code</option>
                                <option value="mobile_money">Mobile Money</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Amount</label>
                            <input type="number" value="25000" readonly>
                        </div>
                        <div class="payment-note">
                            <p><i class="fas fa-info-circle"></i> After clicking "Proceed to Payment", you will be redirected to our secure payment gateway.</p>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary modal-cancel">Cancel</button>
                            <button type="submit" class="btn btn-primary">Proceed to Payment</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Add event listeners
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('.modal-cancel');
        const form = modal.querySelector('.payment-form');

        closeBtn.addEventListener('click', () => closeModal(modal));
        cancelBtn.addEventListener('click', () => closeModal(modal));
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            processPayment(this);
            closeModal(modal);
        });

        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal(modal);
            }
        });

        return modal;
    }

    // Process Payment
    function processPayment(form) {
        const paymentMethod = form.querySelector('#paymentMethod').value;
        
        if (!paymentMethod) {
            alert('Please select a payment method');
            return;
        }

        // Simulate payment processing
        showNotification('Payment initiated! You will be redirected to the payment gateway.', 'success');
        
        // In a real system, this would:
        // 1. Generate payment reference
        // 2. Redirect to payment gateway (Paystack, Flutterwave, etc.)
        // 3. Handle payment callback
        // 4. Update payment status in database
        
        setTimeout(() => {
            showNotification('Payment of ₦25,000 completed successfully!', 'success');
            // Update balance display
            const balanceElement = document.querySelector('.balance-amount');
            if (balanceElement) {
                balanceElement.textContent = '₦0';
            }
        }, 3000);
    }

    // Route request to appropriate departments with proper workflow
    function routeRequestToDepartments(request) {
        // Create workflow instance
        const workflowId = 'WF-' + request.department.toUpperCase() + '-' + Date.now();
        
        // Define workflow steps based on service type
        const workflowSteps = getWorkflowSteps(request.serviceType, request.department);
        
        // Create workflow instance
        const workflowInstance = {
            id: workflowId,
            serviceRequestId: request.id,
            department: request.department,
            serviceType: request.serviceType,
            steps: workflowSteps,
            currentStepIndex: 0,
            status: 'pending',
            createdAt: new Date().toISOString(),
            estimatedCompletion: calculateEstimatedCompletion(workflowSteps)
        };
        
        // Store workflow
        let workflows = JSON.parse(localStorage.getItem('workflowInstances') || '[]');
        workflows.push(workflowInstance);
        localStorage.setItem('workflowInstances', JSON.stringify(workflows));
        
        // Route to departments
        const targetDepartments = [request.department];
        
        // Add billing for paid services
        if (request.amount && request.amount > 0) {
            targetDepartments.push('billing');
        }
        
        // Create notifications for each department
        targetDepartments.forEach(dept => {
            createDepartmentNotification(request, dept, workflowId);
        });
        
        // Update request with workflow ID
        let requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const requestIndex = requests.findIndex(r => r.id === request.id);
        if (requestIndex !== -1) {
            requests[requestIndex].workflowId = workflowId;
            requests[requestIndex].workflowStatus = 'initiated';
            localStorage.setItem('serviceRequests', JSON.stringify(requests));
        }
        
        // Update request timeline
        updateRequestTimeline(request.id, 'workflow_created', `Workflow ${workflowId} created and routed to ${targetDepartments.join(', ')} departments`);
    }
    
    // Get workflow steps based on service type
    function getWorkflowSteps(serviceType, department) {
        const baseSteps = [
            { name: 'Request Received', assignedTo: 'System', estimatedDuration: 0 },
            { name: 'Office Review', assignedTo: 'Office Team', estimatedDuration: 4 },
            { name: 'Department Assignment', assignedTo: department + ' Manager', estimatedDuration: 24 }
        ];
        
        // Add service-specific steps
        if (serviceType.includes('Internet') || serviceType.includes('Network')) {
            baseSteps.push(
                { name: 'Site Survey', assignedTo: 'Field Engineer', estimatedDuration: 48 },
                { name: 'Technical Assessment', assignedTo: 'Technical Lead', estimatedDuration: 24 },
                { name: 'Financial Approval', assignedTo: 'Finance Team', estimatedDuration: 48 },
                { name: 'Equipment Procurement', assignedTo: 'Procurement', estimatedDuration: 72 },
                { name: 'Installation', assignedTo: 'Installation Team', estimatedDuration: 48 },
                { name: 'Service Activation', assignedTo: 'Network Operations', estimatedDuration: 24 },
                { name: 'Customer Handover', assignedTo: 'Customer Success', estimatedDuration: 24 }
            );
        } else if (serviceType.includes('Support')) {
            baseSteps.push(
                { name: 'Issue Analysis', assignedTo: 'Support Engineer', estimatedDuration: 4 },
                { name: 'Solution Implementation', assignedTo: 'Technical Team', estimatedDuration: 24 },
                { name: 'Testing & Verification', assignedTo: 'QA Team', estimatedDuration: 12 },
                { name: 'Customer Confirmation', assignedTo: 'Support Agent', estimatedDuration: 4 }
            );
        } else {
            baseSteps.push(
                { name: 'Processing', assignedTo: department + ' Team', estimatedDuration: 24 },
                { name: 'Completion', assignedTo: department + ' Manager', estimatedDuration: 12 }
            );
        }
        
        return baseSteps;
    }
    
    // Calculate estimated completion time
    function calculateEstimatedCompletion(steps) {
        const totalHours = steps.reduce((sum, step) => sum + step.estimatedDuration, 0);
        const completionDate = new Date();
        completionDate.setHours(completionDate.getHours() + totalHours);
        return completionDate.toISOString();
    }
    
    function createDepartmentNotification(request, department, workflowId = null) {
        let notifications = JSON.parse(localStorage.getItem('departmentNotifications') || '{}');
        
        if (!notifications[department]) {
            notifications[department] = [];
        }
        
        const notification = {
            id: 'NOTIF-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
            requestId: request.id,
            workflowId: workflowId,
            type: 'new_request',
            title: `New ${request.serviceType} Request`,
            message: `New service request from ${request.businessName} - ${request.contactPerson}`,
            priority: request.amount > 100000 ? 'high' : 'normal',
            timestamp: new Date().toISOString(),
            read: false,
            actionRequired: department === request.department,
            department: department,
            customerInfo: {
                name: request.businessName,
                contact: request.contactPerson,
                phone: request.phone,
                email: request.email
            }
        };
        
        notifications[department].push(notification);
        localStorage.setItem('departmentNotifications', JSON.stringify(notifications));
        
        // Update notification count for department dashboards
        updateDepartmentNotificationCount(department);
    }
    
    function updateDepartmentNotificationCount(department) {
        const notifications = JSON.parse(localStorage.getItem('departmentNotifications') || '{}');
        const deptNotifications = notifications[department] || [];
        const unreadCount = deptNotifications.filter(n => !n.read).length;
        
        // Store count for department dashboard
        let counts = JSON.parse(localStorage.getItem('departmentNotificationCounts') || '{}');
        counts[department] = unreadCount;
        localStorage.setItem('departmentNotificationCounts', JSON.stringify(counts));
    }
    
    function updateRequestTimeline(requestId, status, message) {
        let requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const requestIndex = requests.findIndex(r => r.id === requestId);
        
        if (requestIndex !== -1) {
            requests[requestIndex].timeline.push({
                status: status,
                timestamp: new Date().toISOString(),
                message: message
            });
            requests[requestIndex].lastUpdated = new Date().toISOString();
            localStorage.setItem('serviceRequests', JSON.stringify(requests));
        }
    }
    
    // Track request status
    function trackRequest(requestId) {
        const requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const request = requests.find(r => r.id === requestId);
        
        if (request) {
            window.open(`../pages/track-service.html?id=${requestId}`, '_blank');
        } else {
            alert('Request not found!');
        }
    }

    // Show Customer Notifications
    function showCustomerNotifications() {
        const notifications = JSON.parse(localStorage.getItem('customerNotifications') || '[]');
        
        if (notifications.length === 0) {
            alert('No notifications');
            return;
        }
        
        const notificationText = notifications.slice(0, 5).map(notif => 
            `${new Date(notif.timestamp).toLocaleString()}: ${notif.message}`
        ).join('\n\n');
        
        alert(`Recent Notifications:\n\n${notificationText}`);
        
        // Mark all as read
        notifications.forEach(n => n.read = true);
        localStorage.setItem('customerNotifications', JSON.stringify(notifications));
        updateCustomerNotificationCount();
    }
    
    // Update Customer Notification Count
    function updateCustomerNotificationCount() {
        const notifications = JSON.parse(localStorage.getItem('customerNotifications') || '[]');
        const unreadCount = notifications.filter(n => !n.read).length;
        const badge = document.getElementById('customerNotificationCount');
        
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'inline' : 'none';
        }
    }

    // Initialize page with requests loaded
    function initializePage() {
        updateDashboardStats();
        updateCustomerNotificationCount();
        
        // Auto-refresh every 30 seconds
        setInterval(() => {
            updateDashboardStats();
            updateCustomerNotificationCount();
            // Refresh current page if it's requests
            const activePage = document.querySelector('.page.active');
            if (activePage && activePage.id === 'requests-page') {
                loadMyRequests();
            }
        }, 30000);
    }

    // Make functions globally available
    window.showProfile = showProfile;
    window.showSettings = showSettings;
    window.makePayment = makePayment;
    window.routeRequestToDepartments = routeRequestToDepartments;
    window.updateRequestTimeline = updateRequestTimeline;
    window.trackRequest = trackRequest;
    window.loadMyRequests = loadMyRequests;
    window.viewRequestDetails = viewRequestDetails;
    window.payRemaining = payRemaining;
    window.confirmBankTransfer = confirmBankTransfer;
    window.confirmUSSDPayment = confirmUSSDPayment;
    window.confirmMobileMoneyPayment = confirmMobileMoneyPayment;
    window.showCustomerNotifications = showCustomerNotifications;
    window.updateCustomerNotificationCount = updateCustomerNotificationCount;

    // Mobile Responsive Handling
    function handleResize() {
        if (window.innerWidth <= 768) {
            sidebar.classList.add('collapsed');
            mainContent.classList.add('expanded');
        } else {
            sidebar.classList.remove('collapsed');
            mainContent.classList.remove('expanded');
        }
    }

    // Initial resize check
    handleResize();
    
    // Listen for window resize
    window.addEventListener('resize', handleResize);

    // Initialize with dashboard page
    showPage('dashboard');
    initializePage();
});