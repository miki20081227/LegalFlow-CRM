import { Router } from 'express';
import { notificationController } from '../controllers/notificationController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.get('/', protect, notificationController.getNotifications.bind(notificationController));

export default router;
