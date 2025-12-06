import axios from 'axios';
import { prisma } from '../config/prisma';
import { logger } from '../utils/logger';
import { EventNormalizer } from './EventNormalizer';
import { addToEventQueue } from './QueueService';

const normalizer = new EventNormalizer();

export class PollingService {
  async pollClickUp() {
    logger.info('Starting ClickUp polling...');

    // Find all users with ClickUp tokens
    const tokens = await prisma.oAuthToken.findMany({
      where: { provider: 'clickup' },
    });

    for (const token of tokens) {
      try {
        // In a real app, we would iterate over user's workspaces/lists
        // For MVP, we'll assume we have a list of teams/workspaces in metadata
        // or we just fetch the user's teams.
        
        // Fetch teams
        const teamsRes = await axios.get('https://api.clickup.com/api/v2/team', {
          headers: { Authorization: token.accessToken },
        });

        for (const team of teamsRes.data.teams) {
          // Fetch recent events (using history API or similar if available, or just tasks)
          // ClickUp doesn't have a global "events" endpoint easily accessible for polling everything.
          // We might poll specific lists.
          // For this MVP, let's simulate checking for new tasks in the first space.
          
          // This is a simplified polling logic.
          // Real logic: Store last_polled_time, fetch tasks updated > last_polled_time.
        }
      } catch (error) {
        logger.error(`Failed to poll ClickUp for user ${token.userId}`, error);
      }
    }
  }

  start() {
    // Poll every 2 minutes
    setInterval(() => {
      this.pollClickUp();
    }, 2 * 60 * 1000);
  }
}
