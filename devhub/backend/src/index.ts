import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { config } from './config/env';
import { logger } from './utils/logger';
import { errorHandler } from './middlewares/error';
import routes from './routes';
import { setupSwagger } from './config/swagger';

const app = express();
const httpServer = createServer(app);

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/api', routes);

// Swagger
setupSwagger(app);

// Error Handling
app.use(errorHandler);

const startServer = async () => {
  try {
    httpServer.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`);
      logger.info(`Swagger docs available at http://localhost:${config.port}/swagger`);
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
};

startServer();
