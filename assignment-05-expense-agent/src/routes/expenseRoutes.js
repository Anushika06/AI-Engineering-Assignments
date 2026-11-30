import { Router } from 'express';
import { handleExpenseChat } from '../controllers/expenseController.js';

const router = Router();

router.post('/chat', handleExpenseChat);

export default router;
