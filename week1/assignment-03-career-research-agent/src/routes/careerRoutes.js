import { Router } from 'express';
import { handleCareerInsights } from '../controllers/careerController.js';

const router = Router();

router.post('/insights', handleCareerInsights);

export default router;
