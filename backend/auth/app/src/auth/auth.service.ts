import { BadRequestException, Inject, Injectable, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SignInDto } from './dto/create-auth.dto';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { Auth } from './entities/auth.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(Auth) private authRepository: Repository<Auth>) { }

  async signIn(signInDto: SignInDto) {
    const user = await this.authRepository.findOne({where : {email: signInDto.email}});
    // const user = await firstValueFrom(this.client.send({ cmd: 'findByEmail' }, signInDto.email));
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(signInDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // const token = this.jwtService.sign({ id: user.id });
    // return { token };
    console.log("auth id " + user.id)
    return user.id;
  }


  async signUp(Data: any) {
    const existingUser = await this.authRepository.findOne({where : {email: Data.email}});
    // const existingUser = await firstValueFrom(this.client.send({ cmd: 'findByEmail' }, Data.email));
    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(Data.password, 10);
    Data.password = hashedPassword;
    // return firstValueFrom(
    //   this.client.send({ cmd: 'create' }, Data),
    // );

    return await this.authRepository.save(Data);
  }

  async profile(id: number) {
    // return await firstValueFrom(this.client.send({ cmd: 'findOne' }, id));
    return await this.authRepository.findOneBy({ id });
  }

  async googleAuth(Data: any) {
    // const user = await firstValueFrom(this.client.send({ cmd: 'findByEmail' }, Data.email));
    const user = await this.authRepository.findOne({where : {email: Data.email}});

    if (!user) {
      // await firstValueFrom(this.client.send({ cmd: 'createGoogle' }, Data));
      await this.authRepository.save({email: Data.email, username: Data.username});
    }

    // const user1 = await firstValueFrom(this.client.send({ cmd: 'findByEmail' }, Data.email));
    const user1 = await this.authRepository.findOne({where : {email: Data.email}});

    // const token = this.jwtService.sign({ id: user1?.id });
    // return { token };
    return user1?.id;

  }
}
