import { AppError } from '../middlewares/error';

export interface NormalizedEvent {
  provider: string;
  eventKey: string;
  sourceId: string;
  userId?: string;
  title?: string;
  payload: any;
  raw: any;
}

export class EventNormalizer {
  normalize(provider: string, payload: any, headers: any): NormalizedEvent {
    switch (provider) {
      case 'github':
        return this.normalizeGitHub(payload, headers);
      case 'clickup':
        return this.normalizeClickUp(payload);
      case 'slack':
        return this.normalizeSlack(payload);
      default:
        throw new AppError('Provider not supported for normalization', 400);
    }
  }

  private normalizeGitHub(payload: any, headers: any): NormalizedEvent {
    const eventType = headers['x-github-event'];
    const action = payload.action ? `.${payload.action}` : '';
    const eventKey = `github.${eventType}${action}`;

    let sourceId = '';
    let title = '';

    if (payload.pull_request) {
      sourceId = payload.pull_request.id.toString();
      title = payload.pull_request.title;
    } else if (payload.issue) {
      sourceId = payload.issue.id.toString();
      title = payload.issue.title;
    } else if (payload.repository) {
      sourceId = payload.repository.id.toString();
    }

    return {
      provider: 'github',
      eventKey,
      sourceId,
      title,
      payload: {
        repository: payload.repository?.full_name,
        sender: payload.sender?.login,
        url: payload.pull_request?.html_url || payload.issue?.html_url,
      },
      raw: payload,
    };
  }

  private normalizeClickUp(payload: any): NormalizedEvent {
    const eventKey = `clickup.${payload.event}`;
    
    return {
      provider: 'clickup',
      eventKey,
      sourceId: payload.task_id || payload.id,
      title: payload.history_items?.[0]?.after || 'ClickUp Event',
      payload: {
        taskId: payload.task_id,
        workspaceId: payload.webhook_id,
      },
      raw: payload,
    };
  }

  private normalizeSlack(payload: any): NormalizedEvent {
    // Slack URL Verification challenge
    if (payload.type === 'url_verification') {
      return {
        provider: 'slack',
        eventKey: 'slack.verification',
        sourceId: 'verification',
        payload: { challenge: payload.challenge },
        raw: payload,
      };
    }

    const event = payload.event || {};
    const eventKey = `slack.${event.type}`;

    return {
      provider: 'slack',
      eventKey,
      sourceId: event.channel,
      title: event.text,
      payload: {
        channel: event.channel,
        user: event.user,
        text: event.text,
      },
      raw: payload,
    };
  }
}
