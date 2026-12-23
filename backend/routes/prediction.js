import { Router } from 'express';
import { predictFloodRisk } from '../controllers/prediction.js';

const router = Router();
router.post('/', (req, res) => res.json(predictFloodRisk(req.body)));

export default router;
