import { Queue, Worker } from 'bullmq';
import { config } from '../config/env';
import { logger } from '../utils/logger';

const connection = {
  host: config.redis.host,
  port: config.redis.port,
};

export const eventQueue = new Queue('event-queue', { connection });
export const actionQueue = new Queue('action-queue', { connection });

export const addToEventQueue = async (data: any) => {
  await eventQueue.add('process-event', data, {
    removeOnComplete: true,
    removeOnFail: 1000,
  });
};

export const addToActionQueue = async (data: any) => {
  await actionQueue.add('execute-action', data, {
    removeOnComplete: true,
    removeOnFail: 1000,
  });
};
