import { Router } from 'express';
import authRoutes from './auth.routes';
import oauthRoutes from './oauth.routes';
import webhookRoutes from './webhook.routes';
import workflowRoutes from './workflow.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/oauth', oauthRoutes);
router.use('/webhooks', webhookRoutes);
router.use('/workflows', workflowRoutes);

export default router;
