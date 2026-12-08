import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';

import { errorHandler, notFound } from './middleware/error.middleware.js';
import contentRoutes from './routes/content.routes.js';
import healthRoutes from './routes/health.routes.js';
import ideaRoutes from './routes/idea.routes.js';
import userRoutes from './routes/users.routes.js';

const app = express();

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin',
    },
  }),
);

// Allow frontend to communicate with backend
app.use(
  cors({
    origin: process.env.CLIENT_URL,
  }),
);

// Parse incoming JSON requests
app.use(express.json());

// Resolve uploads directory relative to this file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.resolve(__dirname, '../uploads');

// Serve uploaded media
app.use('/uploads', express.static(UPLOAD_DIR));

// API routes
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/idea', ideaRoutes);
app.use('/api/v1/content', contentRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

export default app;
