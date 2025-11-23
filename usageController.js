// backend/controllers/usageController.js - COMPLETE
import CustomerUsage from '../models/CustomerUsage.js';

class UsageController {
  static async recordUsage(req, res) {
    const { customerId, serviceType, usageData } = req.body;
    try {
      const usageRecord = await CustomerUsage.create({
        customerId,
        serviceType,
        usageData
      });

      // Check for over-capping
      const overCapping = await this.checkOverCapping(customerId, serviceType, usageData);
      if (overCapping) {
        await NotificationService.notifyOverCapping(customerId, usageData);
      }

      res.status(201).json({
        ...usageRecord,
        overCapping
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getCustomerUsage(req, res) {
    const { customerId } = req.params;
    const { period = '30d' } = req.query;
    
    try {
      const usageData = await CustomerUsage.findByCustomer(customerId, period);
      const usageStats = await CustomerUsage.getUsageStats(customerId, period);
      
      res.status(200).json({
        usageData,
        stats: usageStats
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getBandwidthUtilization(req, res) {
    const { departmentId } = req.params;
    try {
      const utilization = await CustomerUsage.getBandwidthUtilization(departmentId);
      res.status(200).json(utilization);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async checkOverCapping(customerId, serviceType, usageData) {
    // Implementation for checking usage against limits
    const limits = await CustomerUsage.getUsageLimits(customerId, serviceType);
    return usageData.totalUsage > limits.allowedUsage;
  }
}

export default UsageController;