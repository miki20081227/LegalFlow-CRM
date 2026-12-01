import { Router } from 'express';
import { caseController } from '../controllers/caseController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.get('/', protect, caseController.getAll.bind(caseController));
router.get('/:id', protect, caseController.getOne.bind(caseController));
router.post('/', protect, caseController.create.bind(caseController));
router.put('/:id', protect, caseController.update.bind(caseController));
router.delete('/:id', protect, caseController.delete.bind(caseController));

export default router;