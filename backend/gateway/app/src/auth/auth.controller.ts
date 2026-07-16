import { Controller, Get, Post, Body, Patch, Param, Delete, Inject } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto, CreateUserDto, SignInDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('auth')
export class AuthController {
  // constructor(private readonly authService: AuthService) {}

  constructor(@Inject('AUTH_SERVICE') private readonly client: ClientProxy) { }
  
  @Post('signin')
  signIn(@Body() signInDto: SignInDto) 
  {
    return firstValueFrom(
      this.client.send({ cmd: 'signin' }, signInDto),
    );
  }

  @Post('signup')
  signUp(@Body() signUpDto: CreateUserDto) 
  {
    return firstValueFrom(
      this.client.send({ cmd: 'signup' }, signUpDto),
    );
  }
}
