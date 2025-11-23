import AuthUtils from '../utils/auth.js';

class DepartmentApi {
    static baseUrl = '/api/departments';

    // Get department overview
    static async getOverview(department_id) {
        const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/${department_id}/overview`);
        if (!response.ok) throw new Error('Failed to fetch department overview');
        return await response.json();
    }

    // Get department performance metrics
    static async getPerformance(department_id, period = '30days') {
        const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/${department_id}/performance?period=${period}`);
        if (!response.ok) throw new Error('Failed to fetch department performance');
        return await response.json();
    }

    // Get department requests with filtering
    static async getRequests(department_id, filters = {}) {
        const queryParams = new URLSearchParams({
            ...filters
        });
        const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/${department_id}/requests?${queryParams}`);
        if (!response.ok) throw new Error('Failed to fetch department requests');
        return await response.json();
    }

    // Get team workload
    static async getTeamWorkload(department_id) {
        const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/${department_id}/workload`);
        if (!response.ok) throw new Error('Failed to fetch team workload');
        return await response.json();
    }

    // Get department analytics
    static async getAnalytics(department_id, timeframe = 'month') {
        const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/${department_id}/analytics?timeframe=${timeframe}`);
        if (!response.ok) throw new Error('Failed to fetch department analytics');
        return await response.json();
    }

    // Get request details
    static async getRequestDetails(requestId) {
        try {
            const response = await AuthUtils.authenticatedFetch(`/api/service-requests/${encodeURIComponent(requestId)}`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to fetch request details');
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching request details:', error);
            throw error;
        }
    }

    // Assign request to user
    static async assignRequest(requestId, assignmentData) {
        const response = await AuthUtils.authenticatedFetch(`/api/departments/requests/${requestId}/assign`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(assignmentData)
        });
        if (!response.ok) throw new Error('Failed to assign request');
        return await response.json();
    }

    // Update request status
    static async updateRequestStatus(requestId, status) {
        const response = await AuthUtils.authenticatedFetch(`/api/service-requests/${requestId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status })
        });
        if (!response.ok) throw new Error('Failed to update request status');
        return await response.json();
    }

    // Bulk update request statuses
    static async bulkUpdateStatus(requestIds, status) {
        try {
            // Validate inputs
            if (!Array.isArray(requestIds) || requestIds.length === 0) {
                throw new Error('Invalid request IDs');
            }
            
            const response = await AuthUtils.authenticatedFetch(`/api/departments/requests/bulk-update`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ requestIds, status })
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to perform bulk update');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error performing bulk update:', error);
            throw error;
        }
    }

    // Get team members for department
    static async getTeamMembers(department_id) {
        const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/${department_id}/team-members`);
        if (!response.ok) throw new Error('Failed to fetch team members');
        return await response.json();
    }

    // Escalate request
    static async escalateRequest(requestId, escalationData) {
        const response = await AuthUtils.authenticatedFetch(`/api/service-requests/${requestId}/escalate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(escalationData)
        });
        if (!response.ok) throw new Error('Failed to escalate request');
        return await response.json();
    }

    // Add comments to request
    static async addComment(requestId, commentData) {
        const response = await AuthUtils.authenticatedFetch(`/api/service-requests/${requestId}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(commentData)
        });
        if (!response.ok) throw new Error('Failed to add comment');
        return await response.json();
    }

    // Get request workflow
    static async getRequestWorkflow(requestId) {
        const response = await AuthUtils.authenticatedFetch(`/api/service-requests/${requestId}/workflow`);
        if (!response.ok) throw new Error('Failed to fetch request workflow');
        return await response.json();
    }

    // Update workflow step
    static async updateWorkflowStep(requestId, stepData) {
        const response = await AuthUtils.authenticatedFetch(`/api/service-requests/${requestId}/workflow`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(stepData)
        });
        if (!response.ok) throw new Error('Failed to update workflow step');
        return await response.json();
    }
}

export default DepartmentApi;