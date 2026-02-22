import express from 'express';
import {
  getWorkers,
  getWorker,
  getNearbyWorkers,
  updateWorker,
  toggleAvailability
} from '../controllers/workerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getWorkers);
router.get('/:id', getWorker);
router.get('/nearby/:longitude/:latitude', getNearbyWorkers);
router.put('/:id', protect, authorize('worker'), updateWorker);
router.patch('/:id/availability', protect, authorize('worker'), toggleAvailability);

export default router;