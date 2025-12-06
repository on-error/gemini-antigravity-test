import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';

export class WorkflowController {
  async createWorkflow(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { name, triggerId, actionId, triggerConfig, actionConfig } = req.body;

      const workflow = await prisma.workflow.create({
        data: {
          userId,
          name,
          triggerId,
          actionId,
          triggerConfig,
          actionConfig,
        },
      });

      res.status(201).json({ status: 'success', data: workflow });
    } catch (error) {
      next(error);
    }
  }

  async getWorkflows(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const workflows = await prisma.workflow.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({ status: 'success', data: workflows });
    } catch (error) {
      next(error);
    }
  }

  async getDefinitions(req: Request, res: Response, next: NextFunction) {
    try {
      const triggers = await prisma.triggerDefinition.findMany();
      const actions = await prisma.actionDefinition.findMany();

      res.status(200).json({
        status: 'success',
        data: { triggers, actions },
      });
    } catch (error) {
      next(error);
    }
  }
}
