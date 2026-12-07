import { Router } from 'express';
import { handleCompare } from '../controllers/shopController.js';

const router = Router();

router.post('/compare', handleCompare);

export default router;
