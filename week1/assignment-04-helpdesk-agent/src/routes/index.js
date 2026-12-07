import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import helpdeskRoutes from './helpdeskRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/helpdesk', helpdeskRoutes);

export default router;
