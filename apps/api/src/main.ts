import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { runDatabaseBootstrap } from './database/database-bootstrap';
import { validateEnvironment } from './config/env.validation';

async function bootstrap() {
  validateEnvironment();
  await runDatabaseBootstrap();

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const port = process.env.PORT ?? 3001;
  const corsOrigin = process.env.CORS_ORIGIN!;

  app.use(helmet());
  app.useBodyParser('json', { limit: '100kb' });
  app.enableCors({ origin: corsOrigin });
  app.setGlobalPrefix('api', {
    exclude: [
      { path: 'health', method: RequestMethod.GET },
      { path: 'debug/provider', method: RequestMethod.GET },
      { path: 'debug/quickcommerce/search', method: RequestMethod.GET },
      { path: 'debug/quickcommerce/match', method: RequestMethod.GET },
      { path: 'debug/cache/stats', method: RequestMethod.GET },
      { path: 'debug/cache', method: RequestMethod.DELETE },
    ],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('SaveKart API')
    .setDescription('Grocery price comparison API for Hyderabad')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  await app.listen(port, '0.0.0.0');
}

void bootstrap();
