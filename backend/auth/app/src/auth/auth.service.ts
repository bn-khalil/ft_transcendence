import { BadRequestException, Inject, Injectable, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SignInDto } from './dto/create-auth.dto';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService, @Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  async signIn(signInDto: SignInDto) {
    const user = await firstValueFrom(this.client.send({ cmd: 'findByEmail' }, signInDto.email));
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


  async signUp(Data: any) {
    const existingUser = await firstValueFrom(this.client.send({ cmd: 'findByEmail' }, Data.email));
    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(Data.password, 10);
    Data.password = hashedPassword;
    return firstValueFrom(
      this.client.send({ cmd: 'create' }, Data),
    );
  }

  async profile(id: number) {
    const user = await firstValueFrom(this.client.send({ cmd: 'findOne' }, id));
    console.log(user);
    return await firstValueFrom(this.client.send({ cmd: 'findOne' }, id));
  }

  async googleAuth(Data: any) {
    const user = await firstValueFrom(this.client.send({ cmd: 'findByEmail' }, Data.email));

    if (!user) {
      this.client.send({ cmd: 'createGoogle' }, Data);
    }

    const user1 = await firstValueFrom(this.client.send({ cmd: 'findByEmail' }, Data.email));

    const token = this.jwtService.sign({ id: user1?.id });
    return { token };

  }
}
