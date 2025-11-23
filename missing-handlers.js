// Missing onclick handlers and functions for Galaxy ITT CMS

// Global functions that are referenced but missing implementations

// Customer Dashboard Functions (already implemented in customer-dashboard.js)
// These are backup implementations in case they're not loaded

if (typeof showCustomerNotifications === 'undefined') {
    window.showCustomerNotifications = function() {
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
    };
}

if (typeof showProfile === 'undefined') {
    window.showProfile = function() {
        // Navigate to profile page or show profile modal
        const pages = document.querySelectorAll('.page');
        pages.forEach(page => page.classList.remove('active'));
        
        const profilePage = document.getElementById('profile-page');
        if (profilePage) {
            profilePage.classList.add('active');
        } else {
            alert('Profile page not found');
        }
    };
}

if (typeof showSettings === 'undefined') {
    window.showSettings = function() {
        // Navigate to settings page or show settings modal
        const pages = document.querySelectorAll('.page');
        pages.forEach(page => page.classList.remove('active'));
        
        const settingsPage = document.getElementById('settings-page');
        if (settingsPage) {
            settingsPage.classList.add('active');
        } else {
            alert('Settings page not found');
        }
    };
}

if (typeof makePayment === 'undefined') {
    window.makePayment = function() {
        alert('Payment functionality will redirect to secure payment gateway');
        // In production, this would redirect to payment processor
    };
}

// Department Dashboard Functions
if (typeof refreshData === 'undefined') {
    window.refreshData = function() {
        location.reload();
    };
}

if (typeof logout === 'undefined') {
    window.logout = function() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.clear();
            window.location.href = '../landing.html';
        }
    };
}

// User Management Functions
if (typeof showAddUserModal === 'undefined') {
    window.showAddUserModal = function() {
        const modal = document.getElementById('addUserModal');
        if (modal) {
            modal.style.display = 'block';
        } else {
            alert('Add user functionality not available');
        }
    };
}

if (typeof closeModal === 'undefined') {
    window.closeModal = function() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
    };
}

if (typeof editUser === 'undefined') {
    window.editUser = function(userId) {
        alert(`Edit user functionality - User ID: ${userId}\nThis would open an edit form in production.`);
    };
}

if (typeof deactivateUser === 'undefined') {
    window.deactivateUser = function(userId) {
        if (confirm('Are you sure you want to deactivate this user?')) {
            alert(`User ${userId} has been deactivated.`);
            // In production, this would make an API call
        }
    };
}

// Service Request Functions
if (typeof assignEngineer === 'undefined') {
    window.assignEngineer = function(requestId) {
        const engineer = prompt('Enter engineer name:');
        if (engineer) {
            let requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
            const requestIndex = requests.findIndex(r => r.id === requestId);
            if (requestIndex !== -1) {
                requests[requestIndex].assignedTo = engineer;
                requests[requestIndex].status = 'assigned';
                requests[requestIndex].timeline = requests[requestIndex].timeline || [];
                requests[requestIndex].timeline.push({
                    status: 'assigned',
                    timestamp: new Date().toISOString(),
                    message: `Request assigned to ${engineer}`
                });
                requests[requestIndex].lastUpdated = new Date().toISOString();
                localStorage.setItem('serviceRequests', JSON.stringify(requests));
                
                alert(`Request ${requestId} assigned to ${engineer}`);
                
                // Refresh the page if there's a refresh function
                if (typeof loadNetworkRequests === 'function') {
                    loadNetworkRequests();
                } else if (typeof loadSupportTickets === 'function') {
                    loadSupportTickets();
                }
            }
        }
    };
}

if (typeof updateStatus === 'undefined') {
    window.updateStatus = function(requestId, status) {
        let requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const requestIndex = requests.findIndex(r => r.id === requestId);
        if (requestIndex !== -1) {
            const oldStatus = requests[requestIndex].status;
            requests[requestIndex].status = status;
            requests[requestIndex].timeline = requests[requestIndex].timeline || [];
            requests[requestIndex].timeline.push({
                status: status,
                timestamp: new Date().toISOString(),
                message: `Status updated from ${oldStatus} to ${status}`
            });
            requests[requestIndex].lastUpdated = new Date().toISOString();
            
            localStorage.setItem('serviceRequests', JSON.stringify(requests));
            
            alert(`Request ${requestId} status updated to ${status}`);
            
            // Refresh the page if there's a refresh function
            if (typeof loadNetworkRequests === 'function') {
                loadNetworkRequests();
            } else if (typeof loadSupportTickets === 'function') {
                loadSupportTickets();
            }
        }
    };
}

if (typeof updateTicketStatus === 'undefined') {
    window.updateTicketStatus = function(ticketId, status) {
        // Alias for updateStatus
        updateStatus(ticketId, status);
    };
}

if (typeof viewRequest === 'undefined') {
    window.viewRequest = function(requestId) {
        const requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const request = requests.find(r => r.id === requestId);
        if (request) {
            const paidAmount = request.paidAmount || 0;
            const remainingAmount = request.amount - paidAmount;
            alert(`Request Details:\n\nID: ${request.id}\nService: ${request.serviceType}\nCustomer: ${request.businessName}\nContact: ${request.contactPerson}\nPhone: ${request.phone}\nEmail: ${request.email}\nAddress: ${request.address}\nTotal Amount: ₦${request.amount.toLocaleString()}\nPaid Amount: ₦${paidAmount.toLocaleString()}\nRemaining: ₦${remainingAmount.toLocaleString()}\nStatus: ${request.status}\nAssigned To: ${request.assignedTo || 'Unassigned'}`);
        }
    };
}

if (typeof viewTimeline === 'undefined') {
    window.viewTimeline = function(requestId) {
        const requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const request = requests.find(r => r.id === requestId);
        if (request && request.timeline) {
            const timelineText = request.timeline.map(t => 
                `${new Date(t.timestamp).toLocaleString()}: ${t.message}`
            ).join('\n');
            alert(`Timeline for ${requestId}:\n\n${timelineText}`);
        } else {
            alert('No timeline available for this request');
        }
    };
}

if (typeof viewTicketDetails === 'undefined') {
    window.viewTicketDetails = function(ticketId) {
        // Alias for viewRequest
        viewRequest(ticketId);
    };
}

if (typeof markAsRead === 'undefined') {
    window.markAsRead = function(notificationId) {
        let notifications = JSON.parse(localStorage.getItem('departmentNotifications') || '{}');
        
        // Find and mark notification as read in all departments
        Object.keys(notifications).forEach(dept => {
            const notifIndex = notifications[dept].findIndex(n => n.id === notificationId);
            if (notifIndex !== -1) {
                notifications[dept][notifIndex].read = true;
            }
        });
        
        localStorage.setItem('departmentNotifications', JSON.stringify(notifications));
        
        // Refresh notifications if function exists
        if (typeof loadNotifications === 'function') {
            loadNotifications();
        }
    };
}

if (typeof viewTicket === 'undefined') {
    window.viewTicket = function(ticketId) {
        // Alias for viewTicketDetails
        viewTicketDetails(ticketId);
    };
}

if (typeof assignAgent === 'undefined') {
    window.assignAgent = function(ticketId) {
        // Alias for assignEngineer
        assignEngineer(ticketId);
    };
}

// Track Service Functions
if (typeof trackRequest === 'undefined') {
    window.trackRequest = function(requestId) {
        // Open tracking page in new window
        window.open(`../pages/track-service.html?id=${requestId}`, '_blank');
    };
}

// Payment Functions
if (typeof confirmBankTransfer === 'undefined') {
    window.confirmBankTransfer = function(requestId, amount, paymentOption) {
        if (confirm(`Confirm bank transfer of ₦${amount.toLocaleString()} for request ${requestId}?`)) {
            // Simulate payment processing
            setTimeout(() => {
                completePayment(requestId, amount, paymentOption, 'bank_transfer');
            }, 2000);
        }
    };
}

if (typeof confirmUSSDPayment === 'undefined') {
    window.confirmUSSDPayment = function(requestId, amount, paymentOption) {
        if (confirm(`Confirm USSD payment of ₦${amount.toLocaleString()} for request ${requestId}?`)) {
            // Simulate payment processing
            setTimeout(() => {
                completePayment(requestId, amount, paymentOption, 'ussd');
            }, 2000);
        }
    };
}

if (typeof confirmMobileMoneyPayment === 'undefined') {
    window.confirmMobileMoneyPayment = function(requestId, amount, paymentOption) {
        if (confirm(`Confirm mobile money payment of ₦${amount.toLocaleString()} for request ${requestId}?`)) {
            // Simulate payment processing
            setTimeout(() => {
                completePayment(requestId, amount, paymentOption, 'mobile_money');
            }, 2000);
        }
    };
}

if (typeof completePayment === 'undefined') {
    window.completePayment = function(requestId, amount, paymentOption, method) {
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
            
            requests[requestIndex].timeline = requests[requestIndex].timeline || [];
            requests[requestIndex].timeline.push({
                status: 'payment_received',
                timestamp: new Date().toISOString(),
                message: `Payment of ₦${amount.toLocaleString()} received via ${method}`
            });
            
            localStorage.setItem('serviceRequests', JSON.stringify(requests));
            
            const remainingAmount = request.amount - amount;
            if (remainingAmount > 0) {
                alert(`Payment of ₦${amount.toLocaleString()} completed! Remaining balance: ₦${remainingAmount.toLocaleString()}`);
            } else {
                alert(`Full payment of ₦${amount.toLocaleString()} completed successfully!`);
            }
            
            // Refresh dashboard if function exists
            if (typeof updateDashboardStats === 'function') {
                updateDashboardStats();
            }
        }
    };
}

// Notification Functions
if (typeof updateCustomerNotificationCount === 'undefined') {
    window.updateCustomerNotificationCount = function() {
        const notifications = JSON.parse(localStorage.getItem('customerNotifications') || '[]');
        const unreadCount = notifications.filter(n => !n.read).length;
        const badge = document.getElementById('customerNotificationCount');
        
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'inline' : 'none';
        }
    };
}

// Initialize notification count on page load
document.addEventListener('DOMContentLoaded', function() {
    if (typeof updateCustomerNotificationCount === 'function') {
        updateCustomerNotificationCount();
    }
});

// Modal close functionality for any modal
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-close') || e.target.classList.contains('close')) {
        const modal = e.target.closest('.modal');
        if (modal) {
            modal.style.display = 'none';
            modal.classList.remove('active');
        }
    }
});

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
        e.target.classList.remove('active');
    }
});

console.log('Missing handlers loaded successfully');