import './config/load-env';
import 'reflect-metadata';
import 'pg';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';
import { CanchaImagenStorageService } from './cancha/cancha-imagen-storage.service';
import { prefijoApi } from './config/api-prefix';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const origenes = process.env.FRONTEND_URL?.split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({
    origin: origenes?.length
      ? [
          ...new Set([
            ...origenes,
            'http://localhost:3001',
            'http://127.0.0.1:3001',
          ]),
        ]
      : true,
    credentials: true,
  });

  app.use(json({ limit: '5mb' }));
  app.use(urlencoded({ limit: '5mb', extended: true }));

  // Fotos de canchas: GET {PUBLIC_URL}/uploads/canchas/...
  const storage = app.get(CanchaImagenStorageService);
  app.useStaticAssets(storage.directorioRaiz, {
    prefix: '/uploads/',
    maxAge: '365d',
  });

  app.setGlobalPrefix(prefijoApi());
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Gestión de canchas (API) corriendo en puerto: ${port}`);
}

void bootstrap();
