// Universal Department Notification System
class DepartmentNotificationSystem {
    constructor(departmentName) {
        this.department = departmentName;
        this.notifications = [];
        this.loadNotifications();
    }

    // Load notifications for this department
    loadNotifications() {
        const allNotifications = JSON.parse(localStorage.getItem('departmentNotifications') || '{}');
        this.notifications = allNotifications[this.department] || [];
        return this.notifications;
    }

    // Save notifications to localStorage
    saveNotifications() {
        let allNotifications = JSON.parse(localStorage.getItem('departmentNotifications') || '{}');
        allNotifications[this.department] = this.notifications;
        localStorage.setItem('departmentNotifications', JSON.stringify(allNotifications));
    }

    // Add new notification
    addNotification(notification) {
        const newNotification = {
            id: 'NOTIF-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
            ...notification,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        this.notifications.unshift(newNotification);
        this.saveNotifications();
        return newNotification;
    }

    // Mark notification as read
    markAsRead(notificationId) {
        const notifIndex = this.notifications.findIndex(n => n.id === notificationId);
        if (notifIndex !== -1) {
            this.notifications[notifIndex].read = true;
            this.saveNotifications();
            return true;
        }
        return false;
    }

    // Get unread count
    getUnreadCount() {
        return this.notifications.filter(n => !n.read).length;
    }

    // Get recent notifications
    getRecentNotifications(limit = 10) {
        return this.notifications.slice(0, limit);
    }

    // Render notifications HTML
    renderNotifications(containerId, limit = 5) {
        const container = document.getElementById(containerId);
        const recentNotifications = this.getRecentNotifications(limit);
        
        if (recentNotifications.length === 0) {
            container.innerHTML = '<div class="no-notifications">No notifications</div>';
            return;
        }
        
        container.innerHTML = recentNotifications.map(notif => `
            <div class="notification-item ${notif.read ? 'read' : 'unread'} ${notif.priority || ''}" 
                 onclick="departmentNotifications.markAsRead('${notif.id}'); departmentNotifications.renderNotifications('${containerId}');">
                <div class="notification-header">
                    <h5>${notif.title}</h5>
                    <span class="notification-time">${new Date(notif.timestamp).toLocaleTimeString()}</span>
                </div>
                <p>${notif.message}</p>
                ${notif.requestId ? `
                <div class="notification-actions">
                    <button class="btn btn-xs btn-primary" onclick="event.stopPropagation(); viewRequest('${notif.requestId}')">View Request</button>
                    ${notif.actionRequired ? `<button class="btn btn-xs btn-warning" onclick="event.stopPropagation(); handleAction('${notif.requestId}', '${notif.type}')">Take Action</button>` : ''}
                </div>` : ''}
            </div>
        `).join('');
    }

    // Update notification count badge
    updateNotificationCount(badgeId) {
        const badge = document.getElementById(badgeId);
        const count = this.getUnreadCount();
        
        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'inline' : 'none';
        }
    }

    // Auto-refresh notifications
    startAutoRefresh(containerId, badgeId, interval = 30000) {
        setInterval(() => {
            this.loadNotifications();
            this.renderNotifications(containerId);
            this.updateNotificationCount(badgeId);
        }, interval);
    }
}

// Request routing system
class RequestRouter {
    static departmentRouting = {
        'network': ['network', 'billing'],
        'support': ['support', 'billing'],
        'billing': ['billing'],
        'technical': ['technical', 'billing'],
        'management': ['management', 'billing']
    };

    // Route request to appropriate departments
    static routeRequest(request) {
        const targetDepartments = this.departmentRouting[request.department] || [request.department, 'billing'];
        
        targetDepartments.forEach(dept => {
            this.createDepartmentNotification(request, dept);
        });
        
        // Update request timeline
        this.updateRequestTimeline(request.id, 'routed', `Request routed to ${targetDepartments.join(', ')} departments`);
        
        return targetDepartments;
    }

    // Create notification for specific department
    static createDepartmentNotification(request, department) {
        let notifications = JSON.parse(localStorage.getItem('departmentNotifications') || '{}');
        
        if (!notifications[department]) {
            notifications[department] = [];
        }
        
        const notification = {
            id: 'NOTIF-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
            requestId: request.id,
            type: 'new_request',
            title: `New ${request.serviceType} Request`,
            message: `New service request from ${request.businessName} - ${request.contactPerson}`,
            priority: request.amount > 100000 ? 'high' : 'normal',
            timestamp: new Date().toISOString(),
            read: false,
            actionRequired: department === request.department
        };
        
        notifications[department].unshift(notification);
        localStorage.setItem('departmentNotifications', JSON.stringify(notifications));
        
        return notification;
    }

    // Update request timeline
    static updateRequestTimeline(requestId, status, message) {
        let requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const requestIndex = requests.findIndex(r => r.id === requestId);
        
        if (requestIndex !== -1) {
            if (!requests[requestIndex].timeline) {
                requests[requestIndex].timeline = [];
            }
            
            requests[requestIndex].timeline.push({
                status: status,
                timestamp: new Date().toISOString(),
                message: message
            });
            requests[requestIndex].lastUpdated = new Date().toISOString();
            localStorage.setItem('serviceRequests', JSON.stringify(requests));
        }
    }

    // Notify customer of status updates
    static notifyCustomer(requestId, message) {
        let customerNotifications = JSON.parse(localStorage.getItem('customerNotifications') || '[]');
        customerNotifications.unshift({
            id: 'CUST-NOTIF-' + Date.now(),
            requestId: requestId,
            message: message,
            timestamp: new Date().toISOString(),
            read: false
        });
        localStorage.setItem('customerNotifications', JSON.stringify(customerNotifications));
    }

    // Update request status with notifications
    static updateRequestStatus(requestId, newStatus, message, departmentName) {
        let requests = JSON.parse(localStorage.getItem('serviceRequests') || '[]');
        const requestIndex = requests.findIndex(r => r.id === requestId);
        
        if (requestIndex !== -1) {
            const oldStatus = requests[requestIndex].status;
            requests[requestIndex].status = newStatus;
            
            // Update timeline
            this.updateRequestTimeline(requestId, newStatus, message || `Status updated from ${oldStatus} to ${newStatus}`);
            
            // Notify customer
            this.notifyCustomer(requestId, message || `Your request status has been updated to ${newStatus}`);
            
            // Special handling for completed requests
            if (newStatus === 'completed') {
                this.handleCompletedRequest(requests[requestIndex]);
            }
            
            localStorage.setItem('serviceRequests', JSON.stringify(requests));
            return true;
        }
        return false;
    }

    // Handle completed requests
    static handleCompletedRequest(request) {
        const remainingAmount = request.amount - (request.paidAmount || 0);
        
        if (remainingAmount > 0) {
            // Notify billing department for final payment
            this.createDepartmentNotification({
                ...request,
                serviceType: 'Final Payment Required'
            }, 'billing');
            
            // Notify customer about final payment
            this.notifyCustomer(request.id, `Your service is completed! Please pay the remaining amount of ₦${remainingAmount.toLocaleString()} to close your request.`);
        }
    }
}

// Make classes globally available
window.DepartmentNotificationSystem = DepartmentNotificationSystem;
window.RequestRouter = RequestRouter;