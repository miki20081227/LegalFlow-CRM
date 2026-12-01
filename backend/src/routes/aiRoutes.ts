import { Router } from 'express';
import { aiController } from '../controllers/aiController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// Основной AI-чат (с поддержкой URL для webcrawl)
router.post('/chat', protect, aiController.chat.bind(aiController));

router.post('/analyze-case/:caseId', protect, aiController.analyzeCase.bind(aiController));
router.post('/generate-document', protect, aiController.generateDocument.bind(aiController));
export default router;