import path from 'path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { env } from './server/config/env';
import { db } from './server/services/persistenceAdapter';
import { createApp } from './server/app';

async function startServer() {
  await db.init();
  const app = createApp();

  if (!env.isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`VATC Enterprise ERP Server started on http://0.0.0.0:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VATC ERP Server:', err);
  process.exit(1);
});
