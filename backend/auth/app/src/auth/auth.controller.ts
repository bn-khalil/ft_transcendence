import { Body, Controller, Get, Inject, Post, Req, Request, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { EmailDto, GoogleDto, PasswordDto, RoleDto, SignInDto, SignUpDto } from './dto/create-auth.dto';
import {MessagePattern } from '@nestjs/microservices';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'signin' })
  @Post('signin')
  signIn(@Body() signInDto: SignInDto) 
  {
    return this.authService.signIn(signInDto);
  }

  @MessagePattern({ cmd: 'signup' })
  @Post('signup')
  signUp(@Body() signUpDto: SignUpDto) 
  {
    return this.authService.signUp(signUpDto);
  }

  @Get('profile')
  @MessagePattern({ cmd: 'profile' })
  getProfile(id : number) 
  {
    return this.authService.profile(id);
  }

  @MessagePattern({ cmd: 'google-callback' })
  @Get('google/callback')
  async googleAuthRedirect(googleDto : GoogleDto)
  {
    return await this.authService.googleAuth(googleDto);
  }

  @MessagePattern({ cmd: 'updateEmail' })
  @Post('updateEmail')
  updateEmail(emailDto : EmailDto)
  {
    return this.authService.updateEmail(emailDto);
  }

  @MessagePattern({ cmd: 'updateRole' })
  @Post('updateRole')
  updateRole(roleDto : RoleDto)
  {
    return this.authService.updateRole(roleDto);
  }

  @MessagePattern({ cmd: 'updatePassword' })
  @Post('updatePassword')
  updatePassword(passwordDto : PasswordDto)
  {
    return this.authService.updatePassword(passwordDto);
  }
}