import { Body, Controller, Get, Inject, Post, Req, Request, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/create-auth.dto';
import { ClientProxy, MessagePattern } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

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
    console.log(Data)
    const id = await this.authService.googleAuth(Data);
    console.log("id : " + id)
    return id;
  }

  @MessagePattern({ cmd: 'updateEmail' })
  @Post('updateEmail')
  updateEmail(Data : any)
  {
    return this.authService.updateEmail(Data.id, Data.email);
  }

  @MessagePattern({ cmd: 'updateRole' })
  @Post('updateRole')
  updateRole(Data : any)
  {
    return this.authService.updateRole(Data.id, Data.role);
  }

  @MessagePattern({ cmd: 'updatePassword' })
  @Post('updatePassword')
  updatePassword(Data : any)
  {
    return this.authService.updatePassword(Data.id, Data.oldPass, Data.newPass);
  }
}