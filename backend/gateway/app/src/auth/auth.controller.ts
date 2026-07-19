import { Controller, Get, Post, Body, Patch, Param, Delete, Inject, UseGuards, Req, Res } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthGuard } from '@nestjs/passport';
import { AuthNestGuard } from './auth.guard';


@Controller('auth')
export class AuthController {

  constructor(@Inject('AUTH_SERVICE') private readonly client: ClientProxy) { }
  
  @Post('signin')
  signIn(@Body() Data: any) 
  {
    return firstValueFrom(
      this.client.send({ cmd: 'signin' }, Data),
    );
  }

  @Post('signup')
  signUp(@Body() Data: any) 
  {
    return firstValueFrom(
      this.client.send({ cmd: 'signup' }, Data),
    );
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth(@Req() req) 
  {

  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req, @Res() res) 
  {
    const token = await firstValueFrom(this.client.send({ cmd: 'google-callback' }, req.user));

    return res.redirect(`http://127.0.0.1:5173/gettoken?token=${token}`);
  }

  @UseGuards(AuthNestGuard)
  @Get('profile')
  getProfile(@Req() req) 
  {
    return firstValueFrom(
      this.client.send({ cmd: 'profile' }, req.user.id),
    );
  }

}
