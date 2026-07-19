import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  // const app = await NestFactory.create(AppModule);
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/public/',
  });
   app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();


  // const app = await NestFactory.create<NestExpressApplication>(AppModule);

  //   const microservice = app.connectMicroservice<MicroserviceOptions>({
  //   transport: Transport.TCP,
  //   options: {
  //     host: 'user',
  //     port: 3002,
  //   },
  // });

  // app.useStaticAssets(join(__dirname, '..', 'uploads'), {
  //   prefix: '/public/',
  // });

  // app.useGlobalPipes(
  //   new ValidationPipe({
  //     transform: true,
  //   }),
  // );
  // app.enableCors();
  // await app.startAllMicroservices();