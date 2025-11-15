import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import compression = require('compression');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Response compression - Performans için
  app.use(compression());

  // CORS ayarları
  app.enableCors({
    origin: ['http://localhost:3000', 'https://stnoto.com', 'http://stnoto.com'],
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global prefix
  app.setGlobalPrefix('api');

  // Static files serving - uploads klasörü için
  const express = require('express');
  app.use('/api/uploads', express.static('uploads'));

  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  console.log(`🚀 Yedek Parça Otomasyonu Backend çalışıyor: http://localhost:${port}`);
  console.log(`📚 API Endpoint: http://localhost:${port}/api`);
}
bootstrap();
