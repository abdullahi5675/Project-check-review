import SecurityUtils from '../utils/security.js';
import CSRFToken from '../utils/csrfToken.js';
import Helpers from '../utils/helpers.js';

// Service Request API Service
class ServiceRequestApi {
    static get baseUrl() {
        return `${window.location.protocol}//${window.location.host}/api`;
    }

    // Create new service request
    static async create(serviceRequestData) {
        try {
            const csrfToken = await CSRFToken.getToken();
            const response = await fetch(`${this.baseUrl}/service-requests`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': csrfToken
                },
                body: JSON.stringify(serviceRequestData)
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to create service request');
            }
            
            const result = await response.json();
            
            if (result.success) {
                Helpers.showMessage(`Service request submitted successfully! Tracking ID: ${result.tracking_id}. Your request has been sent to management for approval.`);
            } else {
                Helpers.showMessage(result.message || 'Failed to create service request', 'error');
            }
            
            return result;
        } catch (error) {
            console.error('Error creating service request:', error);
            Helpers.handleApiError(error);
            return { success: false, error: error.message || 'Network error' };
        }
    }

    // Get all service requests
    static async getAll() {
        try {
            const response = await fetch(`${this.baseUrl}/service-requests`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to fetch service requests');
            }
            
            const result = await response.json();
            
            if (!result.success) {
                Helpers.showMessage(result.message || 'Failed to fetch service requests', 'error');
            }
            
            return result;
        } catch (error) {
            console.error('Error fetching service requests:', error);
            Helpers.handleApiError(error);
            return { success: false, error: error.message || 'Network error', data: [] };
        }
    }

    // Get service requests by customer ID
    static async getByCustomer(customerId) {
        try {
            // Validate customer ID to prevent SSRF
            if (!customerId || typeof customerId !== 'string') {
                throw new Error('Invalid customer ID');
            }
            
            const response = await fetch(`${this.baseUrl}/service-requests/customer/${encodeURIComponent(customerId)}`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to fetch customer requests');
            }
            
            const result = await response.json();
            
            if (!result.success && result.message !== 'No service requests found') {
                Helpers.showMessage(result.message || 'Failed to fetch customer requests', 'error');
            }
            
            return result;
        } catch (error) {
            console.error('Error fetching customer requests:', error);
            Helpers.handleApiError(error);
            return { success: false, error: error.message || 'Network error', data: [] };
        }
    }

    // Get service request by ID
    static async getById(id) {
        try {
            // Validate ID to prevent SSRF
            if (!id || typeof id !== 'string') {
                throw new Error('Invalid request ID');
            }
            
            const response = await fetch(`${this.baseUrl}/service-requests/${encodeURIComponent(id)}`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to fetch service request');
            }
            
            const result = await response.json();
            
            if (!result.success && result.message !== 'Service request not found') {
                Helpers.showMessage(result.message || 'Failed to fetch service request', 'error');
            }
            
            return result;
        } catch (error) {
            console.error('Error fetching service request:', error);
            Helpers.handleApiError(error);
            return { success: false, error: error.message || 'Network error' };
        }
    }

    // Update service request status
    static async updateStatus(id, status) {
        try {
            // Validate inputs
            if (!id || typeof id !== 'string') {
                throw new Error('Invalid request ID');
            }
            
            const csrfToken = await CSRFToken.getToken();
            const response = await fetch(`${this.baseUrl}/service-requests/${encodeURIComponent(id)}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': csrfToken
                },
                body: JSON.stringify({ status })
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to update status');
            }
            
            const result = await response.json();
            
            if (result.success) {
                Helpers.showMessage('Status updated successfully!');
            } else {
                Helpers.showMessage(result.message || 'Failed to update status', 'error');
            }
            
            return result;
        } catch (error) {
            console.error('Error updating status:', error);
            Helpers.handleApiError(error);
            return { success: false, error: error.message || 'Network error' };
        }
    }

    // Get service requests by department_id
    static async getByDepartment(department_id) {
        try {
            // Validate department ID
            if (!department_id || typeof department_id !== 'string') {
                throw new Error('Invalid department ID');
            }
            
            const response = await fetch(`${this.baseUrl}/service-requests/department/${encodeURIComponent(department_id)}`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to fetch department requests');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error fetching department requests:', error);
            Helpers.handleApiError(error);
            return { success: false, error: error.message || 'Network error', data: [] };
        }
    }

    // Get service requests by status
    static async getByStatus(status) {
        try {
            // Validate status
            if (!status || typeof status !== 'string') {
                throw new Error('Invalid status');
            }
            
            const response = await fetch(`${this.baseUrl}/service-requests/status/${encodeURIComponent(status)}`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to fetch requests by status');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error fetching requests by status:', error);
            Helpers.handleApiError(error);
            return { success: false, error: error.message || 'Network error', data: [] };
        }
    }
}

// Make globally available
window.ServiceRequestApi = ServiceRequestApi;