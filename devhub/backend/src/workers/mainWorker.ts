import { Worker } from 'bullmq';
import { config } from '../config/env';
import { logger } from '../utils/logger';
import { WorkflowEngine } from '../services/WorkflowEngine';
import { ActionService } from '../services/ActionService';

const connection = {
  host: config.redis.host,
  port: config.redis.port,
};

const workflowEngine = new WorkflowEngine();
const actionService = new ActionService();

export const startWorkers = () => {
  const eventWorker = new Worker(
    'event-queue',
    async (job) => {
      try {
        logger.info(`Processing event job ${job.id}`);
        await workflowEngine.processEvent(job.data);
      } catch (error) {
        logger.error(`Event job ${job.id} failed`, error);
        throw error;
      }
    },
    { connection }
  );

  const actionWorker = new Worker(
    'action-queue',
    async (job) => {
      try {
        logger.info(`Processing action job ${job.id}`);
        const { workflowId, actionId, payload } = job.data;
        await actionService.executeAction(actionId, workflowId, payload);
      } catch (error) {
        logger.error(`Action job ${job.id} failed`, error);
        throw error;
      }
    },
    { connection }
  );

  logger.info('Workers started');
};

// If running standalone
if (require.main === module) {
  startWorkers();
}
