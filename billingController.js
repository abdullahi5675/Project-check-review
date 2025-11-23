// backend/controllers/billingController.js
import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';

class BillingController {
  static async createInvoice(req, res) {
    try {
      const { serviceRequestId, amount, dueDate } = req.body;
      if (!serviceRequestId || !amount) {
        return res.status(400).json({ success: false, message: 'serviceRequestId and amount are required' });
      }

      const invoice = await Invoice.create({
        serviceRequestId,
        amount,
        dueDate: dueDate || null,
        status: 'pending'
      });

      return res.status(201).json({ success: true, data: invoice });
    } catch (error) {
      console.error('createInvoice error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }

  static async processPayment(req, res) {
    try {
      const { invoiceId, amount, paymentMethod } = req.body;
      if (!invoiceId || !amount || !paymentMethod) {
        return res.status(400).json({ success: false, message: 'invoiceId, amount and paymentMethod are required' });
      }

      const payment = await Payment.create({
        invoiceId,
        amount,
        paymentMethod,
        status: 'completed'
      });

      await Invoice.update(invoiceId, { status: 'paid' });

      return res.status(201).json({ success: true, data: payment });
    } catch (error) {
      console.error('processPayment error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }

  static async getCustomerInvoices(req, res) {
    try {
      const { customerId } = req.params;
      const invoices = await Invoice.findByCustomer(customerId);
      return res.status(200).json({ success: true, data: invoices });
    } catch (error) {
      console.error('getCustomerInvoices error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }
}

export default BillingController;
