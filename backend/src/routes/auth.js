import express from 'express';
import {
  registerWorker,
  registerCustomer,
  loginWorker,
  loginCustomer,
  getMe
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Worker routes
router.post('/worker/register', registerWorker);
router.post('/worker/login', loginWorker);

// Customer routes
router.post('/customer/register', registerCustomer);
router.post('/customer/login', loginCustomer);

// Get current user
router.get('/me', protect, getMe);

export default router;