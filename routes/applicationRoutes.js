import express from 'express';
import {
  createApplication,
  getAllApplications,
} from '../controllers/applicationFormController.js';

const router = express.Router();

// Route to create a new application
router.post('/', createApplication);

// Route to get all applications
router.get('/', getAllApplications);

export default router;
