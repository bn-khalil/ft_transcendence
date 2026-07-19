// import { Module } from '@nestjs/common';
// import { AppController } from './app.controller';
// import { AppService } from './app.service';
// import { UsersModule } from './users/users.module';
// import { ClientsModule, Transport } from '@nestjs/microservices';

// @Module({
//   imports: [
//   //   ClientsModule.register([
//   //   {
//   //     name: 'USERS_SERVICE',
//   //     transport: Transport.TCP,
//   //     options: {
//   //       host: 'auth',
//   //       port: 3002,
//   //     },
//   //   },
//   // ]),
//     UsersModule,
//   ],
//   controllers: [AppController],
//   providers: [AppService],
// })
// export class AppModule { }

// // imports: [
// //   ClientsModule.register([
// //     {
// //       name: 'USERS_SERVICE',
// //       transport: Transport.TCP,
// //       options: {
// //         host: 'localhost',
// //         port: 3001,
// //       },
// //     },
// //   ]),
// // ],


import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';

import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/entities/user.entity';
// import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      ignoreEnvFile: true,
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST,
      port: 5432,
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      entities: [User],
      synchronize: true,
    }),
    UsersModule,
    // AuthModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}