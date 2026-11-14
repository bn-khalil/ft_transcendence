import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ExperiencesModule } from './experiences/experiences.module';
import { SkillsModule } from './skills/skills.module';
import { EducationsModule } from './educations/educations.module';
import { CompanyModule } from './company/company.module';
import { JobsModule } from './jobs/jobs.module';
import { ApplicationModule } from './applications/applications.module';
import { InterviewModule } from './interviews/interview.module';
import { PostsModule } from './posts/posts.module';
import { ChatModule } from './chat/chat.module';
import { FriendSystemModule } from './friendSystem/friendSystem.module';
import { NotificationsModule } from './notifications/notification.module';

@Module({
  imports: [AuthModule, UsersModule, ExperiencesModule, SkillsModule, EducationsModule, CompanyModule, JobsModule, ApplicationModule, InterviewModule, PostsModule, FriendSystemModule, ChatModule, NotificationsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
