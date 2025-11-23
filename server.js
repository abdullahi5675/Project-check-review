
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import usersRouter from './routes/users.js';
import customersRouter from './routes/customers.js';
import departmentsRouter from './routes/departments.js';
import servicesRouter from './routes/services.js';
import serviceRequestsRouter from './routes/service-requests.js';
import workflowRouter from './routes/workflow.js';
import approvalsRouter from './routes/approvals.js';
import notificationsRouter from './routes/notifications.js';
import ratingsRouter from './routes/ratings.js';
import usageRouter from './routes/usage.js';
import authRouter from './routes/auth.js';
import billingRouter from './routes/billing.js';
import trackingRouter from './routes/tracking.js';
import invoicesRouter from './routes/invoices.js';
import managementRouter from './routes/management.js';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static files from frontend
app.use(express.static('../frontend'));

// Serve frontend pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/landing.html'));
});

// Register API routes
app.use('/api/users', usersRouter);
app.use('/api/customers', customersRouter);
app.use('/api/departments', departmentsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/service-requests', serviceRequestsRouter);
app.use('/api/workflow', workflowRouter);
app.use('/api/approvals', approvalsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/ratings', ratingsRouter);
app.use('/api/usage', usageRouter);
app.use('/api/auth', authRouter);
app.use('/api/billing', billingRouter);
app.use('/api/tracking', trackingRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/management', managementRouter);

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Customer Management System API is running',
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
    console.log(`🚀 Customer Management System API running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});