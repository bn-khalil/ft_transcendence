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
  constructor(@InjectRepository(Auth) private authRepository: Repository<Auth>, @Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  async signIn(signInDto: SignInDto) {
    const user = await this.authRepository.findOne({where : {email: signInDto.email}});
    if (!user || user.gAuth) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(signInDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user.id;
  }


  async signUp(Data: any) {
    const existingUser = await this.authRepository.findOne({where : {email: Data.email}});
    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(Data.password, 10);
    Data.password = hashedPassword;

    const user = await this.authRepository.save(Data);
    firstValueFrom(this.client.send({ cmd: 'link' }, user.id));
    return user;
  }

  async profile(id: number) {
    return await this.authRepository.findOneBy({ id });
  }

  async googleAuth(Data: any) {
    const user = await this.authRepository.findOne({where : {email: Data.email}});

    if (!user) {
      await this.authRepository.save({email: Data.email, username: Data.username, gAuth : true});
    }

    const user1 = await this.authRepository.findOne({where : {email: Data.email}});

    return user1?.id;
  }

  async updateEmail(id: number, newEmail: string)
  {
    const user = await this.authRepository.findOneBy({id});
    return await this.authRepository.update(id, {email: newEmail});
  }

  async updateRole(id: number, role: string)
  {
    const user = await this.authRepository.findOneBy({id});
    return await this.authRepository.update(id, {role: role});
  }

  async updatePassword(id: number, oldPass: string, newPass: string)
  {
    const user = await this.authRepository.findOneBy({id});
    const password = user?.password
    if (!password)
        throw new UnauthorizedException('Invalid credentials');
    const isPasswordValid = bcrypt.compare(oldPass, password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const hashedPassword = await bcrypt.hash(newPass, 10);
    return await this.authRepository.update(id, {password: hashedPassword});
  }
}
