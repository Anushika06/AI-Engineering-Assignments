import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import careerRoutes from './careerRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/career', careerRoutes);

export default router;
