import { BadRequestException, Inject, Injectable, UnauthorizedException,  } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SignInDto } from './dto/create-auth.dto';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService, private jwtService: JwtService, @Inject('USER_SERVICE') private readonly client: ClientProxy) {}

  async signIn(signInDto: SignInDto)
  {
      const user = await this.usersService.findByEmail(signInDto.email);
      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const isPasswordValid = await bcrypt.compare(signInDto.password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const token = this.jwtService.sign({ id: user.id });
      return { token };
  }

  async signUp(signUpDto: CreateUserDto) {
    const existingUser = await this.usersService.findByEmail(signUpDto.email);
    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(signUpDto.password, 10);
    signUpDto.password = hashedPassword;
    // return this.usersService.create(signUpDto);
    return firstValueFrom(
      this.client.send({ cmd: 'create' }, signUpDto),
    );
  }

  async profile(id: number)
  {
    return this.usersService.findOne(id);
  }

  async githubAuth(githubUser : any)
  {
    const user = await this.usersService.findByEmail(githubUser.email);

    if (!user) {
      this.usersService.createGithub(githubUser);
    }

    const user1 = await this.usersService.findByEmail(githubUser.email);

    const token = this.jwtService.sign({ id: user1?.id });
    return { token };

  }

  async googleAuth(googleUser : any)
  {
    const user = await this.usersService.findByEmail(googleUser.email);

    if (!user) {
      this.usersService.createGoogle(googleUser);
    }

    const user1 = await this.usersService.findByEmail(googleUser.email);

    const token = this.jwtService.sign({ id: user1?.id });
    return { token };

  }
}
