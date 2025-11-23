// backend/controllers/notificationController.js
import Notification from '../models/Notification.js';
import asyncHandler from 'express-async-handler';

// Helper function to get user ID (with fallback for testing)
const getUserId = (req) => {
    // If user is authenticated, use their ID
    if (req.user && req.user.id) {
        return req.user.id;
    }
    
    // For testing purposes, allow user ID from query params or body
    if (req.query.userId) {
        return parseInt(req.query.userId);
    }
    
    if (req.body.userId) {
        return parseInt(req.body.userId);
    }
    
    // Default fallback for testing - CHANGE THIS TO A VALID USER ID FROM YOUR DATABASE
    console.log('⚠️  No user authenticated, using default user ID for testing');
    
    // In the getUserId function, change this line:
    return 1; // Change this to an actual user ID from your users table
    
    // To use an actual user ID from your database, for example:
    // return 2; // or whatever user ID exists in your users table
};

// @desc    Get all notifications for a user
// @route   GET /api/notifications
// @access  Private
const getUserNotifications = asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const notifications = await Notification.findByUserId(userId);
    
    res.json({
        success: true,
        data: notifications,
        userId: userId // Include userId in response for debugging
    });
});

// @desc    Get unread notifications for a user
// @route   GET /api/notifications/unread
// @access  Private
const getUnreadNotifications = asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const notifications = await Notification.findUnreadByUserId(userId);
    
    res.json({
        success: true,
        data: notifications,
        userId: userId
    });
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
    const notificationId = req.params.id;
    const userId = getUserId(req);
    
    // Verify the notification belongs to the user
    const notification = await Notification.findById(notificationId);
    
    if (!notification) {
        return res.status(404).json({
            success: false,
            message: 'Notification not found'
        });
    }
    
    if (notification.user_id !== userId) {
        return res.status(403).json({
            success: false,
            message: 'Not authorized to access this notification'
        });
    }
    
    const updatedNotification = await Notification.markAsRead(notificationId);
    
    res.json({
        success: true,
        data: updatedNotification
    });
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    
    await Notification.markAllAsRead(userId);
    
    res.json({
        success: true,
        message: 'All notifications marked as read'
    });
});

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = asyncHandler(async (req, res) => {
    const notificationId = req.params.id;
    const userId = getUserId(req);
    
    // Verify the notification belongs to the user
    const notification = await Notification.findById(notificationId);
    
    if (!notification) {
        return res.status(404).json({
            success: false,
            message: 'Notification not found'
        });
    }
    
    if (notification.user_id !== userId) {
        return res.status(403).json({
            success: false,
            message: 'Not authorized to delete this notification'
        });
    }
    
    await Notification.delete(notificationId);
    
    res.json({
        success: true,
        message: 'Notification deleted successfully'
    });
});

// @desc    Get unread notification count
// @route   GET /api/notifications/unread-count
// @access  Private
const getUnreadCount = asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const count = await Notification.getUnreadCount(userId);
    
    res.json({
        success: true,
        count: count,
        userId: userId
    });
});

// @desc    Create a new notification
// @route   POST /api/notifications
// @access  Private
const createNotification = asyncHandler(async (req, res) => {
    const { userId, title, message, type } = req.body;
    
    // Validate required fields
    if (!userId || !title || !message || !type) {
        return res.status(400).json({
            success: false,
            message: 'Please provide userId, title, message, and type'
        });
    }
    
    const notification = await Notification.create({
        user_id: userId,
        title,
        message,
        type
    });
    
    res.status(201).json({
        success: true,
        data: notification
    });
});

export {
    getUserNotifications,
    getUnreadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getUnreadCount,
    createNotification
};