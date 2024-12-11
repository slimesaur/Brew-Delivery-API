import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import tracer from 'dd-trace';
import { LoggerErrorInterceptor } from 'nestjs-pino';

import { AppModule } from './app.module';
import { EnvService } from './env/env.service';
import { AppErrorFilter } from './errors/app-error-filter';
import { LoggerService } from './logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    rawBody: true,
  });

  app.enableCors({
    origin: true,
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders:
      'Content-Type,Accept,Authorization,Access-Control-Allow-Origin',
  });

  const LoggerServiceInstance = app.get(LoggerService);

  app.useLogger(LoggerServiceInstance);
  app.useGlobalInterceptors(new LoggerErrorInterceptor());
  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalFilters(new AppErrorFilter());

  app.enableShutdownHooks();

  const configService = app.get(EnvService);
  const port = configService.get('PORT');

  await app.listen(port).then(() => {
    LoggerServiceInstance.log(`HTTP server running on port ${port}!`);
  });
}

tracer.init({
  service: process.env.APP_NAME ?? 'brew',
  env: process.env.NODE_ENV ?? 'development',
  version: process.env.APP_VERSION ?? '1.0.0',
  runtimeMetrics: true,
  logInjection:
    process.env.NODE_ENV !== 'development' && process.env.NODE_ENV !== 'test',
});

bootstrap();
