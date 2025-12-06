import axios from 'axios';
import { prisma } from '../config/prisma';
import { AppError } from '../middlewares/error';
import { logger } from '../utils/logger';

export class ActionService {
  async executeAction(actionId: string, workflowId: string, payload: any) {
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
      include: { user: { include: { oauthTokens: true } } },
    });

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }

    const { actionConfig, user } = workflow;
    const config = actionConfig as any;

    // Find token for the action provider
    // This is a simplification. In real app, we need to know which provider the action belongs to.
    // Assuming we store provider in action definition or config.
    // For this MVP, let's assume we can derive it or it's passed.
    // Let's assume the actionId implies the provider or we look it up.
    
    // Fetch Action Definition to get provider
    const actionDef = await prisma.actionDefinition.findUnique({ where: { id: actionId } });
    if (!actionDef) throw new AppError('Action definition not found', 404);

    const token = user.oauthTokens.find((t) => t.provider === actionDef.provider);
    if (!token) {
      throw new AppError(`No token found for provider ${actionDef.provider}`, 400);
    }

    try {
      switch (actionDef.actionKey) {
        case 'slack.sendMessage':
          await this.executeSlackSendMessage(token.accessToken, config, payload);
          break;
        case 'github.createIssue':
          await this.executeGitHubCreateIssue(token.accessToken, config, payload);
          break;
        default:
          logger.warn(`Action ${actionDef.actionKey} not implemented`);
      }
    } catch (error) {
      logger.error(`Failed to execute action ${actionDef.actionKey}`, error);
      throw error;
    }
  }

  private async executeSlackSendMessage(token: string, config: any, payload: any) {
    await axios.post(
      'https://slack.com/api/chat.postMessage',
      {
        channel: config.channelId,
        text: config.messageTemplate || `New event: ${payload.title}`,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
  }

  private async executeGitHubCreateIssue(token: string, config: any, payload: any) {
    await axios.post(
      `https://api.github.com/repos/${config.owner}/${config.repo}/issues`,
      {
        title: config.titleTemplate || payload.title,
        body: config.bodyTemplate || `Created from DevHub. Source: ${payload.sourceId}`,
      },
      { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.v3+json' } }
    );
  }
}
