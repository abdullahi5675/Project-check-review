class SecurityUtils {
    // Sanitize input to prevent XSS
    static sanitizeInput(input) {
        if (typeof input !== 'string') return input;
        
        return input
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;');
    }

    // Validate URL to prevent SSRF
    static isValidUrl(url) {
        try {
            const urlObj = new URL(url);
            // Only allow http and https protocols
            return ['http:', 'https:'].includes(urlObj.protocol);
        } catch (error) {
            return false;
        }
    }

    // Generate secure random string
    static generateSecureRandom(length = 32) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        const randomArray = new Uint8Array(length);
        crypto.getRandomValues(randomArray);
        
        for (let i = 0; i < length; i++) {
            result += chars.charAt(randomArray[i] % chars.length);
        }
        
        return result;
    }

    // Validate file type
    static isValidFileType(file, allowedTypes = []) {
        if (!file || !file.type) return false;
        return allowedTypes.includes(file.type);
    }

    // Validate file size
    static isValidFileSize(file, maxSizeInMB = 10) {
        if (!file) return false;
        const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
        return file.size <= maxSizeInBytes;
    }

    // Rate limiting helper
    static createRateLimiter(maxRequests = 10, windowMs = 60000) {
        const requests = new Map();
        
        return function(identifier) {
            const now = Date.now();
            const windowStart = now - windowMs;
            
            // Clean old requests
            for (const [key, timestamps] of requests.entries()) {
                requests.set(key, timestamps.filter(time => time > windowStart));
                if (requests.get(key).length === 0) {
                    requests.delete(key);
                }
            }
            
            // Check current requests
            const userRequests = requests.get(identifier) || [];
            if (userRequests.length >= maxRequests) {
                return false; // Rate limit exceeded
            }
            
            // Add current request
            userRequests.push(now);
            requests.set(identifier, userRequests);
            
            return true; // Request allowed
        };
    }

    // Content Security Policy helper
    static setCSPHeaders() {
        const meta = document.createElement('meta');
        meta.httpEquiv = 'Content-Security-Policy';
        meta.content = "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; img-src 'self' data: https:; font-src 'self' https://cdnjs.cloudflare.com;";
        document.head.appendChild(meta);
    }

    // Secure cookie helper
    static setSecureCookie(name, value, days = 7) {
        const expires = new Date();
        expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
        
        document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; secure; samesite=strict`;
    }

    // Get secure cookie
    static getSecureCookie(name) {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
        }
        
        return null;
    }

    // Password strength checker
    static checkPasswordStrength(password) {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        let score = 0;
        let feedback = [];
        
        if (password.length >= minLength) score++;
        else feedback.push('At least 8 characters');
        
        if (hasUpperCase) score++;
        else feedback.push('One uppercase letter');
        
        if (hasLowerCase) score++;
        else feedback.push('One lowercase letter');
        
        if (hasNumbers) score++;
        else feedback.push('One number');
        
        if (hasSpecialChar) score++;
        else feedback.push('One special character');
        
        const strength = score < 2 ? 'weak' : score < 4 ? 'medium' : 'strong';
        
        return {
            score,
            strength,
            feedback,
            isValid: score >= 3
        };
    }

    // Input validation patterns
    static patterns = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^(\+234|0)[789][01]\d{8}$/,
        alphanumeric: /^[a-zA-Z0-9]+$/,
        alphabetic: /^[a-zA-Z\s]+$/,
        numeric: /^\d+$/,
        url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/
    };

    // Validate input against pattern
    static validatePattern(input, pattern) {
        if (typeof pattern === 'string' && this.patterns[pattern]) {
            return this.patterns[pattern].test(input);
        }
        if (pattern instanceof RegExp) {
            return pattern.test(input);
        }
        return false;
    }

    // Escape SQL-like strings (for client-side filtering)
    static escapeSql(str) {
        return str.replace(/'/g, "''").replace(/;/g, '');
    }

    // Generate hash (for client-side verification)
    static async generateHash(data) {
        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(data);
        const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Verify integrity
    static async verifyIntegrity(data, expectedHash) {
        const actualHash = await this.generateHash(data);
        return actualHash === expectedHash;
    }
}

// Make globally available
window.SecurityUtils = SecurityUtils;