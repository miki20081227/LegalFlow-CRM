import { Router } from 'express';
import { analyticsController } from '../controllers/analyticsController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.get('/dashboard', protect, analyticsController.getDashboardStats.bind(analyticsController));

export default router;
