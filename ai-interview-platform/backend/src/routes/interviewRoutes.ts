import { Router } from 'express';
import { InterviewController } from '../controllers/InterviewController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.post('/create', authenticateToken, InterviewController.create);
router.post('/:id/configure', authenticateToken, InterviewController.configure);
router.post('/round/start', authenticateToken, InterviewController.startRound);
router.post('/answer', authenticateToken, InterviewController.submitAnswer);
router.get('/:id/results', authenticateToken, InterviewController.getResults);

export default router;
