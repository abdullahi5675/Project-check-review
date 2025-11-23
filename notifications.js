// backend/routes/notifications.js
import express from 'express';
import {
    getUserNotifications,
    getUnreadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getUnreadCount,
    createNotification
} from '../controllers/notificationController.js';

const router = express.Router();

// Apply middleware if needed (authentication, etc.)
// router.use(authMiddleware);

// Routes that require user context (will be fixed in controller)
router.get('/', getUserNotifications);
router.get('/unread', getUnreadNotifications);
router.get('/unread-count', getUnreadCount);
router.put('/:id/read', markAsRead);
router.put('/read-all', markAllAsRead);
router.delete('/:id', deleteNotification);

// Route to create notifications (for testing or admin use)
router.post('/', createNotification);

// Remove this duplicate route as it conflicts with the root GET
// router.get('/user/:userId', getUserNotifications);

export default router;