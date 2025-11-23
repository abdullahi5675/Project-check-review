// backend/controllers/billingController.js - NEW
import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';

class BillingController {
  static async createInvoice(req, res) {
    const { serviceRequestId, amount, dueDate } = req.body;
    try {
      const invoice = await Invoice.create({
        serviceRequestId,
        amount,
        dueDate,
        status: 'pending'
      });
      
      res.status(201).json(invoice);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async processPayment(req, res) {
    const { invoiceId, amount, paymentMethod } = req.body;
    try {
      const payment = await Payment.create({
        invoiceId,
        amount,
        paymentMethod,
        status: 'completed'
      });
      
      // Update invoice status
      await Invoice.update(invoiceId, { status: 'paid' });
      
      res.status(201).json(payment);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getCustomerInvoices(req, res) {
    const { customerId } = req.params;
    try {
      const invoices = await Invoice.findByCustomer(customerId);
      res.status(200).json(invoices);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }
}

export default BillingController;