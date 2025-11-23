import express from 'express';
import InvoiceController from '../controllers/invoiceController.js';

const router = express.Router();

router.post('/', InvoiceController.generateInvoice);
router.get('/', InvoiceController.getInvoices);

export default router;