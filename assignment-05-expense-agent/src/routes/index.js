import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import expenseRoutes from './expenseRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/expenses', expenseRoutes);

export default router;
