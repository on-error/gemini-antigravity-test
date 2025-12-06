import { Request, Response, NextFunction } from 'express';
import { EventNormalizer } from '../services/EventNormalizer';
import { addToEventQueue } from '../services/QueueService';
import { prisma } from '../config/prisma';
import { logger } from '../utils/logger';

const normalizer = new EventNormalizer();

export class WebhookController {
  async handleWebhook(req: Request, res: Response, next: NextFunction) {
    try {
      const { provider } = req.params;
      const payload = req.body;
      const headers = req.headers;

      logger.info(`Received webhook from ${provider}`);

      // Handle Slack Verification
      if (provider === 'slack' && payload.type === 'url_verification') {
        return res.status(200).send(payload.challenge);
      }

      const normalizedEvent = normalizer.normalize(provider, payload, headers);

      // Log event to DB
      await prisma.eventLog.create({
        data: {
          provider,
          eventKey: normalizedEvent.eventKey,
          normalizedEvent: normalizedEvent as any,
          rawPayload: payload,
        },
      });

      // Add to processing queue
      await addToEventQueue(normalizedEvent);

      res.status(200).json({ received: true });
    } catch (error) {
      logger.error(`Error handling webhook from ${req.params.provider}`, error);
      // Always return 200 to provider to prevent retries on logic errors (unless critical)
      res.status(200).json({ received: false, error: 'Processing failed' });
    }
  }
}
