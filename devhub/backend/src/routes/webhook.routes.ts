import { Router } from 'express';
import { WebhookController } from '../controllers/WebhookController';

const router = Router();
const webhookController = new WebhookController();

router.post('/:provider', webhookController.handleWebhook);

export default router;
