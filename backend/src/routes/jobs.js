import express from 'express';
import {
  createJob,
  getJobs,
  getJob,
  assignWorker,
  updateJobStatus,
  addReview
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('customer'), createJob);
router.get('/', getJobs);
router.get('/:id', getJob);
router.patch('/:id/assign', protect, authorize('customer'), assignWorker);
router.patch('/:id/status', protect, updateJobStatus);
router.post('/:id/review', protect, authorize('customer'), addReview);

export default router;