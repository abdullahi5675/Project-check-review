import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

class AuthController {
    // User registration
    static async register(req, res) {
        try {
            const { companyName, contactPerson, email, phone, address, taxId, password } = req.body;

            // Validation
            if (!companyName || !contactPerson || !email || !phone || !address || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Company name, contact person, email, phone, address, and password are required.'
                });
            }

            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'Password must be at least 6 characters long.'
                });
            }

            // Check if customer already exists
            const existingCustomer = await pool.query(
                'SELECT id FROM customers WHERE email = $1',
                [email.toLowerCase()]
            );

            if (existingCustomer.rows.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'Customer with this email already exists.'
                });
            }

            // Hash password
            const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
            const passwordHash = await bcrypt.hash(password, saltRounds);

            // Generate customer ID
            const customerId = uuidv4();

            // Create customer
            const customerResult = await pool.query(
                `INSERT INTO customers (id, company_name, contact_person, email, phone, address, tax_id, password_hash, status, created_at, updated_at)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                 RETURNING id, company_name, contact_person, email, phone, address, status, created_at`,
                [customerId, companyName, contactPerson, email.toLowerCase(), phone, address, taxId || null, passwordHash]
            );

            const customer = customerResult.rows[0];

            // Generate JWT token
            const tokenPayload = {
                customerId: customer.id,
                email: customer.email,
                role: 'customer'
            };

            const token = jwt.sign(
                tokenPayload,
                process.env.JWT_SECRET || 'fallback-secret',
                { expiresIn: '24h' }
            );

            res.status(201).json({
                success: true,
                message: 'Registration successful',
                data: {
                    customer: {
                        id: customer.id,
                        companyName: customer.company_name,
                        contactPerson: customer.contact_person,
                        email: customer.email,
                        phone: customer.phone,
                        address: customer.address,
                        status: customer.status,
                        createdAt: customer.created_at
                    },
                    token
                }
            });

        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during registration.',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    }

    // User login
    
static async login(req, res) {
    console.log('🔐 Login attempt received:', { email: req.body.email });
    
    try {
        const { email, password } = req.body;

        console.log('📧 Email received:', email);

        if (!email || !password) {
            console.log('❌ Missing email or password');
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }

    

            // Find user by email with department info
            const userQuery = `
                SELECT u.*, d.name as department_name, d.code as department_code
                FROM users u
                LEFT JOIN departments d ON u.department = d.id
                WHERE u.email = $1 AND u.is_active = true
            `;
            const userResult = await pool.query(userQuery, [email.toLowerCase()]);
            
            if (userResult.rows.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password.'
                });
            }

            const user = userResult.rows[0];

            // Verify password
            const isValidPassword = await bcrypt.compare(password, user.password_hash);
            if (!isValidPassword) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password.'
                });
            }

            // Generate JWT token
            const tokenPayload = {
                userId: user.id,
                email: user.email,
                role: user.role,
                department: user.department_code
            };

            const token = jwt.sign(
                tokenPayload,
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN }
            );

            // Generate refresh token
            const refreshToken = jwt.sign(
                tokenPayload,
                process.env.JWT_REFRESH_SECRET,
                { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN }
            );

            // Update last login
            await pool.query(
                'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
                [user.id]
            );

            // Create session record
            await pool.query(
                `INSERT INTO user_sessions (user_id, token, expires_at, ip_address, user_agent) 
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                    user.id,
                    token,
                    new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
                    req.ip,
                    req.get('User-Agent')
                ]
            );

            // Return user info (without sensitive data)
            const userResponse = {
                id: user.id,
                username: user.username,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name,
                role: user.role,
                department: user.department_code,
                department_name: user.department_name,
                last_login: user.last_login,
                created_at: user.created_at
            };

            res.json({
                success: true,
                message: 'Login successful',
                data: {
                    user: userResponse,
                    token,
                    refreshToken,
                    expires_in: 24 * 60 * 60 // 24 hours in seconds
                }
            });

        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during login.',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    }

    // User logout
    static async logout(req, res) {
        try {
            const token = req.header('Authorization')?.replace('Bearer ', '');
            
            if (token) {
                // Revoke the token
                await pool.query(
                    'UPDATE user_sessions SET is_revoked = true WHERE token = $1',
                    [token]
                );
            }

            res.json({
                success: true,
                message: 'Logout successful'
            });

        } catch (error) {
            console.error('Logout error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during logout.',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    }

    // Get current user profile
    static async getProfile(req, res) {
        try {
            const user = req.user;

            // Return user info (without sensitive data)
            const userResponse = {
                id: user.id,
                username: user.username,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name,
                role: user.role,
                department: user.department_code,
                department_name: user.department_name,
                last_login: user.last_login,
                created_at: user.created_at
            };

            res.json({
                success: true,
                data: userResponse
            });

        } catch (error) {
            console.error('Get profile error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch user profile.',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    }

    // Change password
    static async changePassword(req, res) {
        try {
            const { currentPassword, newPassword } = req.body;
            const userId = req.user.id;

            if (!currentPassword || !newPassword) {
                return res.status(400).json({
                    success: false,
                    message: 'Current password and new password are required.'
                });
            }

            if (newPassword.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'New password must be at least 6 characters long.'
                });
            }

            // Get current user with password
            const userResult = await pool.query(
                'SELECT * FROM users WHERE id = $1',
                [userId]
            );

            if (userResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found.'
                });
            }

            const user = userResult.rows[0];

            // Verify current password
            const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);
            if (!isValidPassword) {
                return res.status(401).json({
                    success: false,
                    message: 'Current password is incorrect.'
                });
            }

            // Hash new password
            const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
            const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

            // Update password
            await pool.query(
                'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
                [newPasswordHash, userId]
            );

            // Revoke all existing sessions (security measure)
            await pool.query(
                'UPDATE user_sessions SET is_revoked = true WHERE user_id = $1',
                [userId]
            );

            res.json({
                success: true,
                message: 'Password updated successfully. Please login again.'
            });

        } catch (error) {
            console.error('Change password error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to change password.',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    }

    // Refresh token
    static async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                return res.status(400).json({
                    success: false,
                    message: 'Refresh token is required.'
                });
            }

            // Verify refresh token
            const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
            
            // Check if user exists and is active
            const userQuery = `
                SELECT u.*, d.name as department_name, d.code as department_code
                FROM users u
                LEFT JOIN departments d ON u.department = d.id
                WHERE u.id = $1 AND u.is_active = true
            `;
            const userResult = await pool.query(userQuery, [decoded.userId]);
            
            if (userResult.rows.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid refresh token.'
                });
            }

            const user = userResult.rows[0];

            // Generate new access token
            const newTokenPayload = {
                userId: user.id,
                email: user.email,
                role: user.role,
                department: user.department_code
            };

            const newToken = jwt.sign(
                newTokenPayload,
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN }
            );

            // Create new session
            await pool.query(
                `INSERT INTO user_sessions (user_id, token, expires_at, ip_address, user_agent) 
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                    user.id,
                    newToken,
                    new Date(Date.now() + 24 * 60 * 60 * 1000),
                    req.ip,
                    req.get('User-Agent')
                ]
            );

            res.json({
                success: true,
                message: 'Token refreshed successfully',
                data: {
                    token: newToken,
                    expires_in: 24 * 60 * 60
                }
            });

        } catch (error) {
            console.error('Refresh token error:', error);
            
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: 'Refresh token expired. Please login again.'
                });
            }
            
            res.status(401).json({
                success: false,
                message: 'Invalid refresh token.'
            });
        }
    }

    // Validate token (for frontend to check if token is still valid)
    static async validateToken(req, res) {
        try {
            const user = req.user;
            
            res.json({
                success: true,
                data: {
                    valid: true,
                    user: {
                        id: user.id,
                        username: user.username,
                        email: user.email,
                        first_name: user.first_name,
                        last_name: user.last_name,
                        role: user.role,
                        department: user.department_code,
                        department_name: user.department_name
                    }
                }
            });

        } catch (error) {
            console.error('Validate token error:', error);
            res.status(401).json({
                success: false,
                message: 'Invalid token.',
                data: { valid: false }
            });
        }
    }
}

export default AuthController;