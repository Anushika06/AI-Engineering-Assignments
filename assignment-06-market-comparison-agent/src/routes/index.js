import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import shopRoutes from './shopRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/shop', shopRoutes);

export default router;
