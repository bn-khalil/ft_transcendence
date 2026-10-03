import { Inject, Injectable, } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { EmailDto, GoogleDto, PasswordDto, RoleDto, SignInDto, SignUpDto } from './dto/create-auth.dto';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { Auth } from './entities/auth.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(Auth) private authRepository: Repository<Auth>, @Inject('USER_SERVICE') private readonly client: ClientProxy, private readonly httpService: HttpService) { }

  async signIn(signInDto: SignInDto) {
    const user = await this.authRepository.findOne({ where: { email: signInDto.email } });
    if (!user || user.gAuth) {
      throw new RpcException({ statusCode: 400, message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(signInDto.password, user.password);
    if (!isPasswordValid) {
      throw new RpcException({ statusCode: 400, message: 'Invalid credentials' });
    }
    return user;
  }

  async signUp(signUpDto: SignUpDto) {
    const existingUser = await this.authRepository.findOne({ where: { email: signUpDto.email } });
    if (existingUser) {
      throw new RpcException({ statusCode: 400, message: 'Email already in use' });
    }

    const hashedPassword = await bcrypt.hash(signUpDto.password, 10);
    signUpDto.password = hashedPassword;

    const user = await this.authRepository.save(signUpDto);
    if (user.role == "USER")
      firstValueFrom(this.client.send({ cmd: 'link' }, user.id));
    else {
      const response = await firstValueFrom(
        this.httpService.post(
          'http://company-jobs-service:9001/api/v1/companies/init',
          {"authId" : user.id},
        ),
      );
      return response.data;
    }
    return user;
  }

  async profile(id: string) {
    return await this.authRepository.findOneBy({ id });
  }

  async remove(id: string) {
    firstValueFrom(this.client.send({ cmd: 'remove' }, id));
    return await this.authRepository.delete({ id });
  }

  async googleAuth(googleDto: GoogleDto) {
    const user = await this.authRepository.findOne({ where: { email: googleDto.email } });

    if (!user) {
      const usr = await this.authRepository.save({ email: googleDto.email, username: googleDto.username, gAuth: true });
      firstValueFrom(this.client.send({ cmd: 'link' }, usr.id));
    }

    const user1 = await this.authRepository.findOne({ where: { email: googleDto.email } });

    return user1;
  }

  async updateEmail(emailDto: EmailDto) {
    const user = await this.authRepository.findOneBy({ id: emailDto.id });
    if (user && user.gAuth)
      throw new RpcException({ statusCode: 400, message: 'Invalid credentials' });
    await this.authRepository.update(emailDto.id, { email: emailDto.email });
    return await this.authRepository.findOneBy({ id: emailDto.id });
  }

  async updateRole(roleDto: RoleDto) {
    await this.authRepository.update(roleDto.id, { role: roleDto.role });
    const user = await this.authRepository.findOneBy({ id: roleDto.id });
    return user;
  }

  async updatePassword(passwordDto: PasswordDto) {
    const user = await this.authRepository.findOneBy({ id: passwordDto.id });
    const password = user?.password;
    if (!password || user.gAuth)
      throw new RpcException({ statusCode: 400, message: 'Invalid credentials' });
    const isPasswordValid = await bcrypt.compare(passwordDto.oldPassword, password);
    if (!isPasswordValid) {
      throw new RpcException({ statusCode: 400, message: 'Invalid credentials' });
    }
    const hashedPassword = await bcrypt.hash(passwordDto.newPassword, 10);
    return await this.authRepository.update(passwordDto.id, { password: hashedPassword });
  }
}
