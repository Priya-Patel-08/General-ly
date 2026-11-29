import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import buyerRoutes from './routes/buyer.js';
import shopkeeperRoutes from './routes/shopkeeper.js';
import voiceRoutes from './routes/voice.js';
import listRoutes from './routes/lists.js';
import storeRoutes from './routes/stores.js';
import quoteRoutes from './routes/quotes.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import notificationRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';
import udhaarRoutes from './routes/udhaar.js';
import grihaUdyogRoutes from './routes/grihaUdyog.js';
import festivalRoutes from './routes/festivals.js';
import { config } from './config.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: config.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'voice-kirana-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/buyer', buyerRoutes);
  app.use('/api/shopkeeper', shopkeeperRoutes);
  app.use('/api/voice', voiceRoutes);
  app.use('/api/lists', listRoutes);
  app.use('/api/stores', storeRoutes);
  app.use('/api/quotes', quoteRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/udhaar', udhaarRoutes);
  app.use('/api/griha-udyog', grihaUdyogRoutes);
  app.use('/api/festivals', festivalRoutes);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
