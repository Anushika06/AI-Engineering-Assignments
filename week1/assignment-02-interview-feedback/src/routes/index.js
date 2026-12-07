import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import interviewRoutes from './interviewRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/interview', interviewRoutes);

export default router;
