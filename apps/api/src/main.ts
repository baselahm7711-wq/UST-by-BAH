import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.enableCors({ origin: (origin, cb) => { const allowed = ["http://127.0.0.1:3000", "http://localhost:3000", ...(process.env.CORS_ORIGINS || "").split(",")].map(s => s.trim()).filter(Boolean); if (!origin || allowed.includes(origin)) return cb(null, true); return cb(null, false); }, credentials: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  await app.listen(process.env.PORT || 4000);
}
bootstrap();
