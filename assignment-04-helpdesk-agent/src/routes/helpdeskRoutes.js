import { Router } from 'express';
import { handleHelpdeskQuery } from '../controllers/helpdeskController.js';

const router = Router();

router.post('/query', handleHelpdeskQuery);

export default router;
