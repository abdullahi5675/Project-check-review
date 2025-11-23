class LoginPage {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        const loginForm = document.getElementById('loginForm');
        loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const loginBtn = document.getElementById('loginBtn');
        const loginText = document.getElementById('loginText');
        const loginSpinner = document.getElementById('loginSpinner');
        const errorMessage = document.getElementById('errorMessage');

        // Reset error message
        errorMessage.style.display = 'none';
        errorMessage.textContent = '';
        
        // Show loading state
        loginText.style.display = 'none';
        loginSpinner.style.display = 'inline';
        loginBtn.disabled = true;

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            // First, check if we got any response at all
            if (!response.ok) {
                // Try to get error text from response
                let errorText = await response.text();
                try {
                    // If it's JSON, parse it
                    const errorData = JSON.parse(errorText);
                    throw new Error(errorData.message || `Server error: ${response.status}`);
                } catch (parseError) {
                    // If not JSON, use the raw text
                    throw new Error(errorText || `Server error: ${response.status} ${response.statusText}`);
                }
            }

            // If response is OK, try to parse as JSON
            const data = await response.json();

            if (data.success) {
                // Store token and user data
                localStorage.setItem('authToken', data.data.token);
                localStorage.setItem('userData', JSON.stringify(data.data.user));
                
                // Redirect based on role
                this.redirectBasedOnRole(data.data.user.role);
            } else {
                throw new Error(data.message || 'Login failed');
            }

        } catch (error) {
            console.error('Login error:', error);
            errorMessage.textContent = error.message || 'Login failed. Please try again.';
            errorMessage.style.display = 'block';
        } finally {
            // Reset loading state
            loginText.style.display = 'inline';
            loginSpinner.style.display = 'none';
            loginBtn.disabled = false;
        }
    }

    redirectBasedOnRole(role) {
        const redirectPaths = {
            'admin': '/admin-dashboard.html',
            'manager': '/department-dashboard.html',
            'staff': '/department-dashboard.html',
            'customer': '/customer-portal.html'
        };

        const path = redirectPaths[role] || '/customer-portal.html';
        window.location.href = path;
    }
}

// Initialize login page
document.addEventListener('DOMContentLoaded', () => {
    new LoginPage();
});