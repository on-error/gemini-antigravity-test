import { Router } from 'express';
import { OAuthController } from '../controllers/OAuthController';
import { authenticate } from '../middlewares/auth';

const router = Router();
const oauthController = new OAuthController();

// Start OAuth flow - requires auth to get userId
router.get('/:provider/start', authenticate, oauthController.startAuth);

// Callback - public endpoint hit by provider
router.get('/:provider/callback', oauthController.callback);

export default router;
