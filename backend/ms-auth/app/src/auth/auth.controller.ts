import { Body, Controller} from '@nestjs/common';
import { AuthService } from './auth.service';
import { EmailDto, GoogleDto, PasswordDto, RoleDto, SignInDto, SignUpDto, UserNameDto } from './dto/create-auth.dto';
import {MessagePattern } from '@nestjs/microservices';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'signin' })
  signIn(@Body() signInDto: SignInDto) 
  {
    return this.authService.signIn(signInDto);
  }

  @MessagePattern({ cmd: 'signup' })
  signUp(@Body() signUpDto: SignUpDto) 
  {
    return this.authService.signUp(signUpDto);
  }

  @MessagePattern({ cmd: 'profile' })
  getProfile(id : string)
  {
    return this.authService.profile(id);
  }

  @MessagePattern({ cmd: 'delete' })
  remove(id : string)
  {
    return this.authService.remove(id);
  }

  @MessagePattern({ cmd: 'google-callback' })
  googleAuthRedirect(googleDto : GoogleDto)
  {
    return this.authService.googleAuth(googleDto);
  }

  @MessagePattern({ cmd: 'updateEmail' })
  updateEmail(emailDto : EmailDto)
  {
    return this.authService.updateEmail(emailDto);
  }

  @MessagePattern({ cmd: 'updateRole' })
  updateRole(roleDto : RoleDto)
  {
    return this.authService.updateRole(roleDto);
  }

  @MessagePattern({ cmd: 'updatePassword' })
  updatePassword(passwordDto : PasswordDto)
  {
    return this.authService.updatePassword(passwordDto);
  }

  @MessagePattern({ cmd: 'updateUserName' })
  updateUserName(userNameDto : UserNameDto)
  {
    return this.authService.updateUserName(userNameDto);
  }
}