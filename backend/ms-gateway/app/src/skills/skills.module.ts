import { Module } from '@nestjs/common';
import { SkillsService } from './skills.service';
import { SkillsController } from './skills.controller';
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
  controllers: [SkillsController],
  providers: [SkillsService],
})
export class SkillsModule { }
