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
    const user = await firstValueFrom(this.client.send({ cmd: 'signin' }, Data))
    const token = await this.jwtService.sign({ id: user.id, role: user.role });
    return {token};
  }

  @Post('signup')
  async signUp(@Body() Data: any) 
  {
    return await firstValueFrom(this.client.send({ cmd: 'signup' }, Data));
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
    const user = await firstValueFrom(this.client.send({ cmd: 'google-callback' }, req.user));

    const token = this.jwtService.sign({ id: user.id, role: user.role });

    return res.redirect(`http://127.0.0.1:5173/gettoken?token=${token}`);
  }

  @UseGuards(AuthNestGuard)
  @Get('profile')
  async getProfile(@Req() req) 
  {
    return await firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
  }

  @UseGuards(AuthNestGuard)
  @Post('updateEmail')
  async updateEmail(@Req() req, @Body() body: any) {
    const id = req.user.id;

    const email = body.email;
    
    return await firstValueFrom(this.client.send({ cmd: 'updateEmail' }, {id, email}));
  }

  @UseGuards(AuthNestGuard)
  @Post('updateRole')
  async updateRole(@Req() req, @Body() body: any) {
    const id = req.user.id;

    const role = body.role;
    
    const user =  await firstValueFrom(this.client.send({ cmd: 'updateRole' }, {id, role}));
    const token = await this.jwtService.sign({ id: user.id, role: user.role });
    return {token};
  }

  @UseGuards(AuthNestGuard)
  @Post('updatePassword')
  async updatePassword(@Req() req, @Body() body: any) {
    const id = req.user.id;
    const oldPassword = body.oldPassword;
    const newPassword = body.newPassword;
    
    return await this.client.send({ cmd: 'updatePassword' }, {id, oldPassword, newPassword})
  }
}
