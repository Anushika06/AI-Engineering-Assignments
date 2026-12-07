import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import supportRoutes from './supportRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/support', supportRoutes);

export default router;
