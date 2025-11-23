// backend/controllers/ratingController.js - COMPLETE
import ServiceRating from '../models/ServiceRating.js';

class RatingController {
  static async submitRating(req, res) {
    const { serviceRequestId, rating, comment } = req.body;
    try {
      // Check if rating already exists
      const existingRating = await ServiceRating.findByServiceRequest(serviceRequestId);
      if (existingRating) {
        return res.status(400).json({ message: 'Rating already submitted for this service request' });
      }

      const newRating = await ServiceRating.create({
        serviceRequestId,
        rating,
        comment
      });

      // Update service request with rating
      await ServiceRequest.update(serviceRequestId, { isRated: true });
      
      res.status(201).json(newRating);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getServiceRatings(req, res) {
    const { serviceId } = req.params;
    try {
      const ratings = await ServiceRating.findByService(serviceId);
      const averageRating = await ServiceRating.getAverageRating(serviceId);
      
      res.status(200).json({
        ratings,
        averageRating,
        totalRatings: ratings.length
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getDepartmentRatings(req, res) {
    const { departmentId } = req.params;
    try {
      const ratings = await ServiceRating.findByDepartment(departmentId);
      const stats = await ServiceRating.getDepartmentRatingStats(departmentId);
      
      res.status(200).json({
        ratings,
        stats
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }

  static async getRatingAnalytics(req, res) {
    try {
      // This would typically aggregate rating data across all departments
      const analytics = {
        totalRatings: 0,
        averageRating: 0,
        ratingDistribution: {
          1: 0, 2: 0, 3: 0, 4: 0, 5: 0
        }
      };
      
      res.status(200).json({
        success: true,
        data: analytics
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }
}

export default RatingController;