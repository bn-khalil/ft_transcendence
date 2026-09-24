import { Module } from '@nestjs/common';
import { EducationsService } from './educations.service';
import { EducationsController } from './educations.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'USER_SERVICE',
        transport: Transport.TCP,
        options: {
          host: 'ms-user',
          port: 3000,
        },
      },
    ]),
  ],
  controllers: [EducationsController],
  providers: [EducationsService],
})
export class EducationsModule { }
