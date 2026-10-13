import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ExperiencesModule } from './experiences/experiences.module';
import { SkillsModule } from './skills/skills.module';
import { EducationsModule } from './educations/educations.module';
import { CompanyModule } from './company/company.module';
import { ChatController } from './chat/chat.controller';
import { FriendSystemController } from './friendSystem/friendSystem.controller';

@Module({
  imports: [AuthModule, UsersModule, ExperiencesModule, SkillsModule, EducationsModule, CompanyModule],
  controllers: [AppController, ChatController, FriendSystemController],
  providers: [AppService],
})
export class AppModule {}
