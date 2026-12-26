import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { aesPayloadMiddleware } from './middlewares/aesPayload.js';
import { noSqlSanitizer } from './middlewares/validate.js';

export function createApp(): Express {
  const app = express();

  // Render (and most managed hosts) terminate TLS at a single reverse proxy in front of the app.
  // Trusting that one hop lets rate limiting and audit logs read the real client IP from X-Forwarded-For.
  app.set('trust proxy', 1);

  // 1. Security Headers
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'https:', 'blob:'],
          connectSrc: ["'self'", ...env.ALLOWED_ORIGINS],
          upgradeInsecureRequests: env.NODE_ENV === 'production' ? [] : null,
        },
      },
      hsts: env.NODE_ENV === 'production' ? { maxAge: 31536000, includeSubDomains: true } : false,
      crossOriginEmbedderPolicy: false,
    })
  );

  // 2. CORS Whitelist
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (e.g. mobile apps, curl) or matched origins
        if (!origin || env.ALLOWED_ORIGINS.includes(origin) || env.NODE_ENV !== 'production') {
          callback(null, true);
        } else {
          callback(new Error(`Origin ${origin} not permitted by CORS policy`));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Bypass-Tunnel-Reminder', 'x-client-type', 'x-request-id'],
    })
  );

  // 3. Body & Cookie Parsing
  // Capture the exact raw request body for webhook HMAC verification (e.g. Razorpay X-Razorpay-Signature)
  app.use(
    express.json({
      limit: '5mb',
      verify: (req: Request, _res: Response, buf: Buffer) => {
        if (buf && buf.length > 0) {
          (req as any).rawBody = buf.toString('utf8');
        }
      },
    })
  );
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));
  app.use(cookieParser());
  app.use(aesPayloadMiddleware);
  app.use(noSqlSanitizer);

  // 4. Global API Rate Limiter (Enforced on /api and env.API_PREFIX)
  app.use('/api', apiLimiter);
  if (env.API_PREFIX !== '/api') {
    app.use(env.API_PREFIX, apiLimiter);
  }


  // 5. Health Check Endpoint (Both Root and API Prefix)
  const healthHandler = (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'UP',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
    });
  };
  app.get('/health', healthHandler);
  app.get(`${env.API_PREFIX}/health`, healthHandler);

  // 6. Mount API Routes (Both /api and env.API_PREFIX e.g. /api/v1)
  if (env.API_PREFIX !== '/api') {
    app.use('/api', apiRouter);
  }
  app.use(env.API_PREFIX, apiRouter);

  // 6b. OpenAPI & Swagger Documentation Endpoints
  app.get('/api/docs/openapi.json', async (_req: Request, res: Response) => {
    try {
      const fs = await import('fs');
      const path = await import('path');
      const specPath = path.resolve(process.cwd(), 'src/docs/openapi.json');
      if (fs.existsSync(specPath)) {
        res.setHeader('Content-Type', 'application/json');
        res.send(fs.readFileSync(specPath, 'utf8'));
      } else {
        res.status(404).json({ error: 'OpenAPI spec file not found' });
      }
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to load OpenAPI spec', details: err?.message });
    }
  });

  app.get('/api-docs', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/html');
    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ServiceHub Enterprise API Documentation</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
  <style>
    body { margin: 0; background: #0b0f19; }
    .swagger-ui .topbar { display: none; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"></script>
  <script>
    window.onload = () => {
      window.ui = SwaggerUIBundle({
        url: '/api/docs/openapi.json',
        dom_id: '#swagger-ui',
        deepLinking: true
      });
    };
  </script>
</body>
</html>`);
  });

  // 7. 404 Handler for undefined routes
  app.use('*', (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Endpoint ${req.method} ${req.originalUrl} not found on this server.`,
      },
    });
  });

  // 8. Centralized Error Handler
  app.use(errorHandler);

  return app;
}
