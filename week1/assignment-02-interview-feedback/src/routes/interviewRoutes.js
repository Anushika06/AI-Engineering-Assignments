import { Router } from 'express';
import { handleEvaluate } from '../controllers/interviewController.js';

const router = Router();

router.post('/evaluate', handleEvaluate);

export default router;
