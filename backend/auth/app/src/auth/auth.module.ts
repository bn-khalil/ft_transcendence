import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from 'src/users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { GithubStrategy } from './strategies/github.strategy/github.strategy';
import { GoogleStrategy } from './strategies/google.strategy/google.strategy';

@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '2h' },
    }),
    PassportModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, GithubStrategy, GoogleStrategy],
  exports: [AuthService],
})
export class AuthModule {}
