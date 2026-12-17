import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/index.js';

// Routers
import { healthRouter } from './modules/health/health.router.js';
import { districtsRouter } from './modules/districts/districts.router.js';
import { categoriesRouter } from './modules/categories/categories.router.js';
import { competitionsRouter } from './modules/competitions/competitions.router.js';
import { registrationsRouter } from './modules/registrations/registrations.router.js';
import { contestantsRouter } from './modules/contestants/contestants.router.js';
import { eventsRouter } from './modules/events/events.router.js';
import { attendanceRouter } from './modules/attendance/attendance.router.js';
import { judgesRouter } from './modules/judges/judges.router.js';
import { evaluationsRouter } from './modules/evaluations/evaluations.router.js';
import { resultsRouter } from './modules/results/results.router.js';
import { leaderboardsRouter } from './modules/leaderboards/leaderboards.router.js';
import { reportsRouter } from './modules/reports/reports.router.js';
import { notificationsRouter } from './modules/notifications/notifications.router.js';
import { supportRouter } from './modules/support/support.router.js';

export function createApp(): Express {
  const app = express();

  // Security & Logging
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow all in development or if origin in whitelist
        if (!origin || config.nodeEnv === 'development' || config.allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, true); // Permissive for initial multi-host deployment testing
        }
      },
      credentials: true,
    })
  );

  if (config.nodeEnv !== 'test') {
    app.use(morgan('combined'));
  }

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Root & Health
  app.use('/', healthRouter);

  // API v1 Routers
  const apiV1 = express.Router();
  apiV1.use('/districts', districtsRouter);
  apiV1.use('/categories', categoriesRouter);
  apiV1.use('/competitions', competitionsRouter);
  apiV1.use('/registrations', registrationsRouter);
  apiV1.use('/contestants', contestantsRouter);
  apiV1.use('/events', eventsRouter);
  apiV1.use('/attendance', attendanceRouter);
  apiV1.use('/judges', judgesRouter);
  apiV1.use('/evaluations', evaluationsRouter);
  apiV1.use('/results', resultsRouter);
  apiV1.use('/leaderboards', leaderboardsRouter);
  apiV1.use('/reports', reportsRouter);
  apiV1.use('/notifications', notificationsRouter);
  apiV1.use('/support', supportRouter);

  app.use('/api/v1', apiV1);

  // 404 Handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: `Cannot ${req.method} ${req.originalUrl}` },
    });
  });

  // Central Error Handler
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error('API Error:', err);
    res.status(err.status || 500).json({
      success: false,
      error: {
        code: err.code || 'INTERNAL_SERVER_ERROR',
        message: err.message || 'An unexpected server error occurred',
      },
    });
  });

  return app;
}

