class CSRFToken {
    static tokenCache = null;
    static tokenExpiry = null;

    // Get CSRF token from server or cache
    static async getToken() {
        // Check if we have a valid cached token
        if (this.tokenCache && this.tokenExpiry && Date.now() < this.tokenExpiry) {
            return this.tokenCache;
        }

        try {
            // Try to get token from server
            const response = await fetch('/api/csrf-token', {
                method: 'GET',
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                this.tokenCache = data.token;
                this.tokenExpiry = Date.now() + (30 * 60 * 1000); // 30 minutes
                return this.tokenCache;
            }
        } catch (error) {
            console.warn('Failed to fetch CSRF token from server:', error);
        }

        // Fallback: generate client-side token
        return this.generateClientToken();
    }

    // Generate a client-side token as fallback
    static generateClientToken() {
        const timestamp = Date.now().toString();
        const random = Math.random().toString(36).substr(2, 15);
        const token = btoa(`${timestamp}-${random}`);
        
        this.tokenCache = token;
        this.tokenExpiry = Date.now() + (30 * 60 * 1000); // 30 minutes
        
        return token;
    }

    // Validate token format
    static isValidToken(token) {
        if (!token || typeof token !== 'string') {
            return false;
        }

        // Check minimum length
        if (token.length < 16) {
            return false;
        }

        // Check if it's base64 encoded
        try {
            const decoded = atob(token);
            return decoded.includes('-');
        } catch (error) {
            return false;
        }
    }

    // Clear cached token
    static clearToken() {
        this.tokenCache = null;
        this.tokenExpiry = null;
    }

    // Refresh token
    static async refreshToken() {
        this.clearToken();
        return await this.getToken();
    }

    // Add CSRF token to form
    static addToForm(form) {
        this.getToken().then(token => {
            // Remove existing CSRF input
            const existingInput = form.querySelector('input[name="csrf_token"]');
            if (existingInput) {
                existingInput.remove();
            }

            // Add new CSRF input
            const csrfInput = document.createElement('input');
            csrfInput.type = 'hidden';
            csrfInput.name = 'csrf_token';
            csrfInput.value = token;
            form.appendChild(csrfInput);
        });
    }

    // Add CSRF token to headers
    static async addToHeaders(headers = {}) {
        const token = await this.getToken();
        return {
            ...headers,
            'X-CSRF-Token': token
        };
    }

    // Middleware for fetch requests
    static async secureRequest(url, options = {}) {
        const token = await this.getToken();
        
        const secureOptions = {
            ...options,
            headers: {
                ...options.headers,
                'X-CSRF-Token': token
            }
        };

        return fetch(url, secureOptions);
    }
}

// Make globally available
window.CSRFToken = CSRFToken;