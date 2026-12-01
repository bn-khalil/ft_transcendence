import { Inject, Injectable, } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { EmailDto, GoogleDto, PasswordDto, RoleDto, SignInDto, SignUpDto, UserNameDto } from './dto/create-auth.dto';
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
    const { password, ...newUser } = user;
    return newUser;
  }

  async signUp(signUpDto: SignUpDto) {
    const existingUser = await this.authRepository.findOne({ where: { email: signUpDto.email } });
    if (existingUser) {
      throw new RpcException({ statusCode: 400, message: 'Email already in use' });
    }

    const existingUser1 = await this.authRepository.findOne({ where: { username: signUpDto.username } });
    if (existingUser1) {
      throw new RpcException({ statusCode: 400, message: 'username already in use' });
    }

    const hashedPassword = await bcrypt.hash(signUpDto.password, 10);
    signUpDto.password = hashedPassword;

    const user = await this.authRepository.save(signUpDto);
    if (user.role == "USER")
      await firstValueFrom(this.client.send({ cmd: 'link' }, user.id));
    else {
      const response = await firstValueFrom(
        this.httpService.post(
          'http://company-jobs-service:9001/api/v1/companies/init',
          { "authId": user.id },
        ),
      );
      return response.data;
    }
    const { password, ...newUser } = user;
    return newUser;
  }

  async profile(id: string) {
    const user = await this.authRepository.findOneBy({ id });
    if (!user)
      return;
    const { password, ...newUser } = user;
    return newUser;
  }

  async remove(id: string) {
    await firstValueFrom(this.client.send({ cmd: 'remove' }, id));
    return await this.authRepository.delete({ id });
  }

  private async generateUniqueUsername(base: string): Promise<string> {
    const cleaned = (base ?? '').trim() || 'user';
    let candidate = cleaned;
    while (await this.authRepository.findOne({ where: { username: candidate } })) {
      candidate = `${cleaned}${Math.floor(1000 + Math.random() * 9000)}`;
    }
    return candidate;
  }

  async googleAuth(googleDto: GoogleDto) {
    const user = await this.authRepository.findOne({ where: { email: googleDto.email } });

    if (user && !user.gAuth) {
      throw new RpcException({ statusCode: 400, message: 'Invalid credentials' });
    }

    if (!user) {
      const username = await this.generateUniqueUsername(googleDto.username);
      const usr = await this.authRepository.save({ email: googleDto.email, username, gAuth: true });
      await firstValueFrom(this.client.send({ cmd: 'link' }, usr.id));
    }

    const user1 = await this.authRepository.findOne({ where: { email: googleDto.email } });
    if (!user1)
      return;
    const { password, ...newUser } = user1;
    return newUser;
  }

  async updateEmail(emailDto: EmailDto) {
    const existingUser = await this.authRepository.findOne({ where: { email: emailDto.email } });
    if (existingUser) {
      throw new RpcException({ statusCode: 400, message: 'Email already in use' });
    }
    const user = await this.authRepository.findOneBy({ id: emailDto.id });
    if (user && user.gAuth)
      throw new RpcException({ statusCode: 400, message: 'Invalid credentials' });
    await this.authRepository.update(emailDto.id, { email: emailDto.email });
    const user1 = await this.authRepository.findOneBy({ id: emailDto.id });
    if (!user1)
      return;
    const { password, ...newUser } = user1;
    return newUser;
  }

  async updateRole(roleDto: RoleDto) {
    const userf = await this.authRepository.findOneBy({ id: roleDto.id });
    if (!userf || userf.role)
      return;
    await this.authRepository.update(roleDto.id, { role: roleDto.role });
    const user = await this.authRepository.findOneBy({ id: roleDto.id });
    if (!user)
      return;
    const { password, ...newUser } = user;
    return newUser;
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

  async updateUserName(userNameDto: UserNameDto) {
    const existingUser1 = await this.authRepository.findOne({ where: { username: userNameDto.username } });
    if (existingUser1) {
      throw new RpcException({ statusCode: 400, message: 'username already in use' });
    }
    await this.authRepository.update(userNameDto.id, { username: userNameDto.username });
    const user1 = await this.authRepository.findOneBy({ id: userNameDto.id });
    if (!user1)
      return;
    const { password, ...newUser } = user1;
    return newUser;
  }
}
