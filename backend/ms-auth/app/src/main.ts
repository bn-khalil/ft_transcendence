import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { MicroserviceOptions, RpcException, Transport } from '@nestjs/microservices';

async function bootstrap() {
  // const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // const microservice = app.connectMicroservice<MicroserviceOptions>({
  //   transport: Transport.TCP,
  //   options: {
  //     host: 'auth',
  //     port: 3001,
  //   },
  // },
  // );

  // app.useGlobalPipes(
  //   new ValidationPipe({
  //     transform: true,
  //   }),
  // );

  // microservice.useGlobalPipes(
  //   new ValidationPipe({
  //     whitelist: true,
  //     forbidNonWhitelisted: true,
  //     transform: true,
  //     exceptionFactory: (errors) => new RpcException(errors),
  //   }),
  // );

  // app.useGlobalPipes(
  //   new ValidationPipe()
  // );


  // microservice.useGlobalPipes(
  //   new ValidationPipe()
  // );

  // app.enableCors();

  // await app.startAllMicroservices();

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.TCP,
      options: {
        host: 'ms-auth',
        port: 3000,
      },
    },
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => new RpcException(errors),
    }),
  );

  await app.listen();
}
bootstrap();
