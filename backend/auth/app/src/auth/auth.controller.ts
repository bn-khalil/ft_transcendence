import { Body, Controller, Get, Post, Req, Request, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/create-auth.dto';
import { MessagePattern } from '@nestjs/microservices';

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
  signUp(@Body() Data: any) 
  {
    return this.authService.signUp(Data);
  }

  @Get('profile')
  @MessagePattern({ cmd: 'profile' })
  getProfile(id : number) 
  {
    return this.authService.profile(id);
  }

  @MessagePattern({ cmd: 'google-callback' })
  @Get('google/callback')
  async googleAuthRedirect(Data : any) 
  {
    const token = await this.authService.googleAuth(Data);
    return token.token;
  }
}