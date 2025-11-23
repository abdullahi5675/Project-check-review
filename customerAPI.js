import AuthUtils from '../utils/auth.js';

class CustomerApi {
    static baseUrl = '/api/customers';

    // Get customer's service requests
    static async getMyRequests() {
        try {
            const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/requests`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to fetch requests');
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching requests:', error);
            throw error;
        }
    }

    // Create new service request
    static async createServiceRequest(requestData) {
        try {
            const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/requests`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestData)
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to create service request');
            }
            return await response.json();
        } catch (error) {
            console.error('Error creating service request:', error);
            throw error;
        }
    }

    // Get request details
    static async getRequestDetails(requestId) {
        try {
            const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/requests/${requestId}`);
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

    // Get customer profile
    static async getProfile() {
        try {
            const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/profile`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to fetch profile');
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching profile:', error);
            throw error;
        }
    }

    // Update customer profile
    static async updateProfile(profileData) {
        try {
            const response = await AuthUtils.authenticatedFetch(`${this.baseUrl}/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(profileData)
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network error' }));
                throw new Error(errorData.message || 'Failed to update profile');
            }
            return await response.json();
        } catch (error) {
            console.error('Error updating profile:', error);
            throw error;
        }
    }
}

export default CustomerApi;