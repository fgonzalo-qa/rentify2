// src/index.ts

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import routes from './routes';

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: [process.env.FRONTEND_URL || 'http://localhost:3001', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
if (process.env.NODE_ENV !== 'test') {
  app.use(rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    message: { success: false, error: 'Demasiadas solicitudes, intentá más tarde' },
  }));
}
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

const frontendPath = path.join(__dirname, '..', 'frontend', 'public');
app.use(express.static(frontendPath));
app.use('/api', routes);

app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ success: false, error: 'Ruta no encontrada' });
  } else {
    res.sendFile(path.join(frontendPath, 'index.html'));
  }
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server] Error:', err);
  res.status(500).json({ success: false, error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log('');
  console.log('  🚀 Rentify v2 corriendo!');
  console.log(`  🌐 App:    http://localhost:${PORT}`);
  console.log(`  📡 API:    http://localhost:${PORT}/api`);
  console.log(`  ❤️  Health: http://localhost:${PORT}/api/health`);
  console.log('');
  console.log('  👤 Usuarios demo:');
  console.log('     Admin:       admin@rentify.com  / 123456');
  console.log('     Propietario: owner@rentify.com  / 123456');
  console.log('     Inquilino:   test@test.com      / 123456');
  console.log('');
});

export default app;
