import axios from 'axios';
import { prisma } from '../config/prisma';
import { config } from '../config/env';
import { AppError } from '../middlewares/error';

export class OAuthService {
  async getAuthUrl(provider: string, userId: string) {
    switch (provider) {
      case 'github':
        return `https://github.com/login/oauth/authorize?client_id=${config.oauth.github.clientId}&scope=repo,admin:repo_hook,user:email&state=${userId}`;
      case 'slack':
        return `https://slack.com/oauth/v2/authorize?client_id=${config.oauth.slack.clientId}&scope=chat:write,channels:read,files:write&state=${userId}`;
      case 'clickup':
        return `https://app.clickup.com/api?client_id=${config.oauth.clickup.clientId}&redirect_uri=${config.env === 'production' ? 'https://devhub.com' : 'http://localhost:3000'}/api/oauth/clickup/callback&state=${userId}`;
      case 'notion':
        return `https://api.notion.com/v1/oauth/authorize?client_id=${config.oauth.notion.clientId}&response_type=code&owner=user&redirect_uri=${config.env === 'production' ? 'https://devhub.com' : 'http://localhost:3000'}/api/oauth/notion/callback&state=${userId}`;
      default:
        throw new AppError('Provider not supported', 400);
    }
  }

  async handleCallback(provider: string, code: string, userId: string) {
    let accessToken = '';
    let refreshToken = '';
    let metadata = {};

    switch (provider) {
      case 'github':
        const githubRes = await axios.post(
          'https://github.com/login/oauth/access_token',
          {
            client_id: config.oauth.github.clientId,
            client_secret: config.oauth.github.clientSecret,
            code,
          },
          { headers: { Accept: 'application/json' } }
        );
        if (githubRes.data.error) throw new AppError(githubRes.data.error_description, 400);
        accessToken = githubRes.data.access_token;
        break;

      case 'clickup':
        const clickupRes = await axios.post(
          'https://api.clickup.com/api/v2/oauth/token',
          {
            client_id: config.oauth.clickup.clientId,
            client_secret: config.oauth.clickup.clientSecret,
            code,
          }
        );
        accessToken = clickupRes.data.access_token;
        break;

      case 'notion':
        const authStr = Buffer.from(`${config.oauth.notion.clientId}:${config.oauth.notion.clientSecret}`).toString('base64');
        const notionRes = await axios.post(
          'https://api.notion.com/v1/oauth/token',
          {
            grant_type: 'authorization_code',
            code,
            redirect_uri: config.env === 'production' ? 'https://devhub.com' : 'http://localhost:3000/api/oauth/notion/callback',
          },
          {
            headers: {
              Authorization: `Basic ${authStr}`,
              'Content-Type': 'application/json',
            },
          }
        );
        accessToken = notionRes.data.access_token;
        metadata = { workspace_id: notionRes.data.workspace_id, bot_id: notionRes.data.bot_id };
        break;
        
      // Add other providers here
      
      default:
        throw new AppError('Provider not supported', 400);
    }

    // Store token
    await prisma.oAuthToken.upsert({
      where: {
        provider_userId: {
          provider,
          userId,
        },
      },
      update: {
        accessToken,
        refreshToken,
        metadata,
        expiresAt: null, // Handle expiration if needed
      },
      create: {
        provider,
        userId,
        accessToken,
        refreshToken,
        metadata,
      },
    });

    return { success: true };
  }
}
