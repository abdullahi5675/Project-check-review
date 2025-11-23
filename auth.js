class AuthUtils {
    // Check if user is authenticated
    static isAuthenticated() {
        const token = localStorage.getItem('authToken');
        const userData = localStorage.getItem('userData');
        
        if (!token || !userData) {
            return false;
        }

        // Check if token is expired (basic check)
        try {
            const tokenData = JSON.parse(atob(token.split('.')[1]));
            return tokenData.exp * 1000 > Date.now();
        } catch (error) {
            return false;
        }
    }

    // Get current user data
    static getCurrentUser() {
        try {
            const userData = localStorage.getItem('userData');
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            return null;
        }
    }

    // Get auth token
    static getToken() {
        return localStorage.getItem('authToken');
    }

    // Logout user
    static logout() {
        const token = this.getToken();
        
        // Call logout API if token exists
        if (token) {
            fetch('/api/auth/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }).catch(error => console.error('Logout API error:', error));
        }

        // Clear local storage
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        
        // Redirect to login
        window.location.href = '/login.html';
    }

    // Make authenticated API calls
    static async authenticatedFetch(url, options = {}) {
        const token = this.getToken();
        
        if (!token) {
            this.logout();
            throw new Error('No authentication token');
        }

        const defaultOptions = {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                ...options.headers
            }
        };

        const response = await fetch(url, { ...defaultOptions, ...options });
        
        // Handle token expiration
        if (response.status === 401) {
            this.logout();
            throw new Error('Authentication expired');
        }

        return response;
    }

    // Check if user has required role
    static hasRole(requiredRole) {
        const user = this.getCurrentUser();
        return user && user.role === requiredRole;
    }

    // Check if user has any of the required roles
    static hasAnyRole(requiredRoles) {
        const user = this.getCurrentUser();
        return user && requiredRoles.includes(user.role);
    }

    // Check if user is in required department
    static inDepartment(requiredDepartment) {
        const user = this.getCurrentUser();
        return user && user.department === requiredDepartment;
    }
}