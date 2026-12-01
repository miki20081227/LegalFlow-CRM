import { Router } from 'express';
import { documentController } from '../controllers/documentController';
import { protect } from '../middleware/authMiddleware';
import { upload } from '../config/multer';

const router = Router();

// Все документы пользователя
router.get('/', protect, documentController.getAll.bind(documentController));

// Загрузка документа (универсальная)
router.post('/upload', protect, upload.single('file'), documentController.upload.bind(documentController));

// Удаление документа
router.delete('/:id', protect, documentController.delete.bind(documentController));

// Документы конкретного дела (для совместимости)
router.get('/cases/:caseId/documents', protect, documentController.getDocuments.bind(documentController));

export default router;
