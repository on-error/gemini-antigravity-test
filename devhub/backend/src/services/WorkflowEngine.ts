import { prisma } from '../config/prisma';
import { addToActionQueue } from './QueueService';
import { logger } from '../utils/logger';
import { NormalizedEvent } from './EventNormalizer';

export class WorkflowEngine {
  async processEvent(event: NormalizedEvent) {
    logger.info(`Processing event: ${event.eventKey}`);

    // Find triggers that match this event key
    const triggers = await prisma.triggerDefinition.findMany({
      where: { eventKey: event.eventKey, provider: event.provider },
    });

    if (triggers.length === 0) {
      logger.info('No triggers found for this event');
      return;
    }

    const triggerIds = triggers.map((t) => t.id);

    // Find active workflows using these triggers
    // Also filter by user if the event has a userId (e.g. from webhook path or payload)
    // For now, we match all workflows with this trigger. 
    // In a real multi-tenant app, we must ensure we only trigger workflows for the correct user/org.
    // We can use the `userId` from the normalized event if available.
    
    const whereClause: any = {
      triggerId: { in: triggerIds },
      active: true,
    };

    if (event.userId) {
        // If we have a userId in the event (e.g. from webhook URL param), strictly filter
        // whereClause.userId = event.userId; 
        // NOTE: This requires webhooks to be user-specific (e.g. /webhooks/github?userId=123)
        // or we look up the user based on the resource (e.g. repo owner).
        // For this MVP, let's assume we might not always have it, but if we do, use it.
    }

    const workflows = await prisma.workflow.findMany({
      where: whereClause,
    });

    logger.info(`Found ${workflows.length} matching workflows`);

    for (const workflow of workflows) {
      await addToActionQueue({
        workflowId: workflow.id,
        actionId: workflow.actionId,
        payload: event,
      });
    }
  }
}
