import { Router } from 'express';
import { handleSupportQuery } from '../controllers/supportController.js';

const router = Router();

router.post('/query', handleSupportQuery);

export default router;
