import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
// import { AuthNestGuard } from './auth.guard';

@Controller()
export class AppController {
  // // constructor(private readonly appService: AppService) {}

  // constructor(
  //   @Inject('USERS_SERVICE')
  //   private readonly client: ClientProxy,
  // ) { }


  // @Get()
  // getHello(): string {
  //   // return this.appService.getHello();
  //   return "hello";
  // }

  // // @UseGuards(AuthNestGuard)
  // @Get('/a')
  // async getUsers() {
  //   return firstValueFrom(
  //     this.client.send({ cmd: 'get-users' }, {}),
  //   );
  // }

  // @Get('/profile')
  // async getProfile() {
  //   return firstValueFrom(
  //     this.client.send({ cmd: 'profile' }, {}),
  //   );
  // }
}
