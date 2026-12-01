import { Router } from 'express';
import { searchController } from '../controllers/searchController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.get('/', protect, searchController.search.bind(searchController));

export default router;
