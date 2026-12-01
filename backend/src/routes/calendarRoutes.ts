import { Router } from 'express';
import { calendarController } from '../controllers/calendarController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.get('/deadlines', protect, calendarController.getDeadlines.bind(calendarController));

export default router;
