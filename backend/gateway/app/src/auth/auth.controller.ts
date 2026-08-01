import { Controller, Get, Post, Body, Patch, Param, Delete, Inject, UseGuards, Req, Res } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthGuard } from '@nestjs/passport';
import { AuthNestGuard } from './auth.guard';
import { JwtService } from '@nestjs/jwt';


@Controller('auth')
export class AuthController {

  constructor(@Inject('AUTH_SERVICE') private readonly client: ClientProxy, private jwtService: JwtService) { }
  
  @Post('signin')
  async signIn(@Body() Data: any) 
  {
    const id = await firstValueFrom(this.client.send({ cmd: 'signin' }, Data))
    const token = await this.jwtService.sign({ id: id });
    console.log(id)
    console.log("token : " + token)
    return {token};
  }

  @Post('signup')
  signUp(@Body() Data: any) 
  {
    // console.log(Data)
    return firstValueFrom(
      this.client.send({ cmd: 'signup' }, Data),
    );
    // const token = this.jwtService.sign({ id: id });
    // return token;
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
    const id = await firstValueFrom(this.client.send({ cmd: 'google-callback' }, req.user));

    const token = this.jwtService.sign({ id: id });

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
