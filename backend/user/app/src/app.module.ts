import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
  //   ClientsModule.register([
  //   {
  //     name: 'USERS_SERVICE',
  //     transport: Transport.TCP,
  //     options: {
  //       host: 'auth',
  //       port: 3002,
  //     },
  //   },
  // ]),
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }

// imports: [
//   ClientsModule.register([
//     {
//       name: 'USERS_SERVICE',
//       transport: Transport.TCP,
//       options: {
//         host: 'localhost',
//         port: 3001,
//       },
//     },
//   ]),
// ],
