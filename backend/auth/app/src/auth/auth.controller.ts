import { Body, Controller, Get, Post, Req, Request, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/create-auth.dto';
import { AuthNestGuard } from './auth.guard';
import { AuthGuard } from '@nestjs/passport';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { MessagePattern } from '@nestjs/microservices';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'hello' })
  getUsers() {
    return [
      { id: 1, name: 'John' },
      { id: 2, name: 'Alice' },
    ];
  }

  @MessagePattern({ cmd: 'signin' })
  @Post('signin')
  signIn(@Body() signInDto: SignInDto) 
  {
    return this.authService.signIn(signInDto);
  }

  @MessagePattern({ cmd: 'signup' })
  @Post('signup')
  signUp(@Body() signUpDto: CreateUserDto) 
  {
    return this.authService.signUp(signUpDto);
  }

  @UseGuards(AuthNestGuard)
  @Get('profile')
  @MessagePattern({ cmd: 'profile' })
  getProfile(@Request() req) 
  {
    return this.authService.profile(req.user.id);
  }

  // @UseGuards(AuthNestGuard)
  // @Get('admin')
  // async getAdmin(@Request() req)
  // {
  //   const user = await this.authService.profile(req.user.id);
  //   if (user?.role !== "admin")
  //     throw new UnauthorizedException();
  //   return user;
  // }

  @Get('github')
  @UseGuards(AuthGuard('github'))
  async githubAuth(@Req() req) 
  {

  }

  @Get('github/callback')
  @UseGuards(AuthGuard('github'))
  async githubAuthRedirect(@Req() req, @Res() res) 
  {
    const token = await this.authService.githubAuth(req.user);
    
    return res.json(token);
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
    const token = await this.authService.googleAuth(req.user);

    return res.redirect(`http://localhost:5173/auth/gettoken?token=${token.token}`);
  }
}