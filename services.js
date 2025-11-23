import express from 'express';
import ServiceController from '../controllers/serviceController.js';

const router = express.Router();

// GET /api/services - Get all services
router.get('/', ServiceController.getServices);

// GET /api/services/:id - Get service by ID
router.get('/:id', ServiceController.getServiceById);

// POST /api/services - Create new service
router.post('/', ServiceController.createService);

// PUT /api/services/:id - Update service
router.put('/:id', ServiceController.updateService);

// DELETE /api/services/:id - Delete service
router.delete('/:id', ServiceController.deleteService);

export default router;