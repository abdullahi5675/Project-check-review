// backend/routes/billing.js - NEW
import express from 'express';
import BillingController from '../controllers/billingController.js';

const router = express.Router();

router.post('/invoices', BillingController.createInvoice);
router.post('/payments', BillingController.processPayment);
router.get('/customers/:customerId/invoices', BillingController.getCustomerInvoices);

export default router;