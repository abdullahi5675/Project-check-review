// Department-based authorization middleware
const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Verify user belongs to department
const verifyDepartmentAccess = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        
        if (!user) {
            return res.status(401).json({ success: false, message: 'User not found' });
        }

        // Check if user has access to requested department
        const requestedDept = req.params.department_id || req.body.department;
        
        if (user.role !== 'admin' && user.department !== requestedDept) {
            return res.status(403).json({ 
                success: false, 
                message: 'Access denied: You can only access your department data' 
            });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
};

module.exports = { verifyDepartmentAccess };