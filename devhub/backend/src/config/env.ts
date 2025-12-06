import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('3000'),
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string(),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().default('6379'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  // OAuth Credentials (Placeholders)
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  SLACK_CLIENT_ID: z.string().optional(),
  SLACK_CLIENT_SECRET: z.string().optional(),
  CLICKUP_CLIENT_ID: z.string().optional(),
  CLICKUP_CLIENT_SECRET: z.string().optional(),
  NOTION_CLIENT_ID: z.string().optional(),
  NOTION_CLIENT_SECRET: z.string().optional(),
});

const envVars = envSchema.parse(process.env);

export const config = {
  port: parseInt(envVars.PORT, 10),
  databaseUrl: envVars.DATABASE_URL,
  jwtSecret: envVars.JWT_SECRET,
  redis: {
    host: envVars.REDIS_HOST,
    port: parseInt(envVars.REDIS_PORT, 10),
  },
  env: envVars.NODE_ENV,
  oauth: {
    github: {
      clientId: envVars.GITHUB_CLIENT_ID,
      clientSecret: envVars.GITHUB_CLIENT_SECRET,
    },
    slack: {
      clientId: envVars.SLACK_CLIENT_ID,
      clientSecret: envVars.SLACK_CLIENT_SECRET,
    },
    clickup: {
      clientId: envVars.CLICKUP_CLIENT_ID,
      clientSecret: envVars.CLICKUP_CLIENT_SECRET,
    },
    notion: {
      clientId: envVars.NOTION_CLIENT_ID,
      clientSecret: envVars.NOTION_CLIENT_SECRET,
    },
  },
};
