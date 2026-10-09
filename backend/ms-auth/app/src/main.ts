import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { MicroserviceOptions, RpcException, Transport } from '@nestjs/microservices';

async function bootstrap() {

  // const app = await NestFactory.createMicroservice<MicroserviceOptions>(
  //   AppModule,
  //   {
  //     transport: Transport.TCP,
  //     options: {
  //       host: 'ms-auth',
  //       port: 3000,
  //     },
  //   },
  // );

  // app.useGlobalPipes(
  //   new ValidationPipe({
  //     whitelist: true,
  //     forbidNonWhitelisted: true,
  //     transform: true,
  //     exceptionFactory: (errors) => new RpcException(errors),
  //   }),
  // );

  // await app.listen();

  const app = await NestFactory.create(AppModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: 3000,
    },
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => new RpcException(errors),
    }),
  );

  await app.startAllMicroservices();

  await app.listen(3001, '0.0.0.0');
}
bootstrap();

// const app = await NestFactory.create(AppModule);

// app.connectMicroservice<MicroserviceOptions>({
//   transport: Transport.TCP,
//   options: {
//     host: '0.0.0.0',
//     port: 3000,
//   },
// });

// app.getHttpAdapter().getInstance().get('/health', (req, res) => {
//   res.status(200).json({ status: 'ok' });
// });

// await app.startAllMicroservices();

// await app.listen(3001, '0.0.0.0');
