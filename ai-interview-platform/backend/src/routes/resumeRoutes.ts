import { Router } from 'express';
import multer from 'multer';
import { ResumeController } from '../controllers/ResumeController';
import { authenticateToken } from '../middleware/authMiddleware';

const upload = multer({ dest: 'uploads/' });
const router = Router();

router.post('/upload', authenticateToken, upload.single('resume'), ResumeController.upload);

export default router;
