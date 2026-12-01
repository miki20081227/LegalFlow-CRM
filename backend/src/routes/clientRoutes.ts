import { Router } from 'express';
import { clientController } from '../controllers/clientController';
import { protect } from '../middleware/authMiddleware'; // <-- ДОБАВИЛИ ИМПОРТ

const router = Router();

// GET /api/clients - получить всех клиентов (пока без защиты, для тестов)
router.get('/', clientController.getAll.bind(clientController));
router.get('/:id', clientController.getById.bind(clientController));

// POST, PUT, DELETE - ТОЛЬКО для авторизованных пользователей!
router.post('/', protect, clientController.create.bind(clientController));
router.put('/:id', protect, clientController.update.bind(clientController));
router.delete('/:id', protect, clientController.delete.bind(clientController));

export default router;