import express from 'express';
import {
  generateProfile,
  getPriceSuggestion,
  getSkillTips
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate-profile', generateProfile);
router.post('/suggest-price', getPriceSuggestion);
router.get('/skill-tips/:workerId', protect, getSkillTips);

export default router;