import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { UsersModule } from 'src/users/users.module';
import { NotificationsController } from './notifications.controller';

@Module({
  imports: [HttpModule, UsersModule],
  controllers: [NotificationsController],
})
export class NotificationsModule {}