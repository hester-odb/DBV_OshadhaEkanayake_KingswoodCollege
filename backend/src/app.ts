import path from 'node:path';
import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { ServerConfig } from './config/ServerConfig.js';
import { ResilienceController } from './controllers/ResilienceController.js';
import { DetoxChallengeDTO } from './domain/DetoxChallenge.js';
import { DigitalCharterDTO } from './domain/DigitalCharter.js';
import { ForensicCaseRecord } from './domain/ForensicCase.js';
import { KindnessPledgeDTO } from './domain/KindnessPledge.js';
import { errorHandler } from './middleware/errorHandler.js';
import { RateLimiter } from './middleware/rateLimiter.js';
import { JsonCollectionStore } from './repositories/JsonCollectionStore.js';
import {
  createSeedCharters,
  createSeedDetoxChallenges,
  createSeedForensicCases,
  createSeedPledges,
} from './repositories/seedData.js';
import { createApiRouter } from './routes/apiRouter.js';
import { CharterService } from './services/CharterService.js';
import { DetoxService } from './services/DetoxService.js';
import { ForensicService } from './services/ForensicService.js';
import { HabitAdvisorService } from './services/HabitAdvisorService.js';
import { PledgeService } from './services/PledgeService.js';

/**
 * Composes and encapsulates the RESILIA Express application graph.
 */
export function createApp(config: ServerConfig = new ServerConfig()): Express {
  const app = express();
  const dataDir = config.dataDir;

  const charterStore = new JsonCollectionStore<DigitalCharterDTO>(
    path.join(dataDir, 'charters.json'),
    createSeedCharters
  );
  const pledgeStore = new JsonCollectionStore<KindnessPledgeDTO>(
    path.join(dataDir, 'pledges.json'),
    createSeedPledges
  );
  const forensicStore = new JsonCollectionStore<ForensicCaseRecord>(
    path.join(dataDir, 'forensics.json'),
    createSeedForensicCases
  );
  const detoxStore = new JsonCollectionStore<DetoxChallengeDTO>(
    path.join(dataDir, 'detox.json'),
    createSeedDetoxChallenges
  );

  const controller = new ResilienceController({
    charters: new CharterService(charterStore),
    pledges: new PledgeService(pledgeStore),
    forensics: new ForensicService(forensicStore),
    habits: new HabitAdvisorService(),
    detox: new DetoxService(detoxStore),
  });

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          !origin ||
          origin === 'null' ||
          origin === config.corsOrigin ||
          /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
        ) {
          callback(null, true);
          return;
        }
        callback(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'PATCH'],
    })
  );
  app.use(express.json({ limit: '32kb' }));
  app.use(new RateLimiter(60_000, 180).middleware);

  app.use('/api/v1', createApiRouter(controller));

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Requested endpoint does not exist.',
      },
    });
  });

  app.use(errorHandler);

  return app;
}
