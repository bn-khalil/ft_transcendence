import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { join } from 'path';
import { ValidationPipe } from '@nestjs/common';
import { GlobalExceptionFilter } from './globalExceptionHandler';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/public/',
  });

  app.enableCors();
  
  const wsProxy = createProxyMiddleware({
    pathFilter: '/ws',
    target: 'http://ms-chat:8080',
    changeOrigin: true,
    ws: true
  });
  app.use(wsProxy);
  app.getHttpServer().on('upgrade', wsProxy.upgrade);


    app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
