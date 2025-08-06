
// WebinarRequestRoutes.js
import express from 'express';
import {
  addWebinarRequest,
  getAllWebinarRequests,
  getWebinarRequestById,
  deleteWebinarRequest,
} from '../controllers/WebinarRequestController.js';

const router = express.Router();

// Route to create a new webinar request
router.post('/', addWebinarRequest);

// Route to get all webinar requests
router.get('/', getAllWebinarRequests);

// Route to get a single webinar request by ID
router.get('/:id', getWebinarRequestById);

// Route to delete a webinar request by ID
router.delete('/:id', deleteWebinarRequest);

export default router;
