import { Controller, Get, Post, Body, Param, Delete, Inject, UseGuards, Req, Res, BadRequestException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthGuard } from '@nestjs/passport';
import { AuthNestGuard } from './auth.guard';
import { JwtService } from '@nestjs/jwt';
import { EmailDto, PasswordDto, RoleDto, SignInDto, SignUpDto, UserNameDto } from './dto/create-auth.dto';
import { HttpService } from '@nestjs/axios';
import { unlink } from 'fs/promises';

const FEED_URL = 'http://ms-feed-posts:3000/posts';
const FRIENDS_URL = 'http://ms-chat:8080/api/friends';

@Controller('auth')
export class AuthController {

  constructor(
    @Inject('AUTH_SERVICE') private readonly client: ClientProxy,
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
    private jwtService: JwtService,
    private readonly httpService: HttpService,
  ) { }

  @Post('signin')
  async signIn(@Body() Data: SignInDto) {
    try {
      const user = await firstValueFrom(this.client.send({ cmd: 'signin' }, Data))
      const token = await this.jwtService.sign({ id: user.id, role: user.role });
      return { token };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('signup')
  async signUp(@Body() Data: SignUpDto) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'signup' }, Data));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth(@Req() req) {

  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req, @Res() res) {
    try {
      const user = await firstValueFrom(this.client.send({ cmd: 'google-callback' }, req.user));
      const token = await this.jwtService.sign({ id: user.id, role: user.role });
      const redirect = new URL('/gettoken', process.env.FRONTEND_ORIGIN || 'http://localhost:5173');
      redirect.searchParams.set('token', token);
      return res.redirect(redirect.toString());
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get('profile')
  async getProfile(@Req() req) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get('getUser/:id')
  async getUser(@Param('id') id) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'profile' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Delete('delete')
  async remove(@Req() req) {
    try {
      await firstValueFrom(
        this.httpService.delete(`${FEED_URL}/by-author`, {
          headers: { 'X-User-Id': req.user.id },
        }),
      ).catch(() => { });
      if (req.user.role === 'USER') {
        const user = await firstValueFrom(this.userClient.send({ cmd: 'profile' }, req.user.id));
        if (user.image)
          await unlink("./uploads/" + user.image);
        const profile = await firstValueFrom(
          this.userClient.send<{ id?: string }>({ cmd: 'profile' }, req.user.id),
        ).catch(() => null);
        if (profile?.id) {
          await firstValueFrom(
            this.httpService.delete(`${FRIENDS_URL}/${encodeURIComponent(profile.id)}/all`),
          ).catch(() => { });
          await firstValueFrom(
            this.httpService.delete(
              `${process.env.MS_COMPANY_JOBS_URL}user/${encodeURIComponent(profile.id)}/applications`,
              { headers: { 'X-User-Id': profile.id } },
            ),
          ).catch(() => { });
        }
      }
      return await firstValueFrom(this.client.send({ cmd: 'delete' }, req.user.id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Post('updateEmail')
  async updateEmail(@Req() req, @Body() body: EmailDto) {
    try {
      const id = req.user.id;
      const email = body.email;
      return await firstValueFrom(this.client.send({ cmd: 'updateEmail' }, { id, email }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Post('updateRole')
  async updateRole(@Req() req, @Body() body: RoleDto) {
    try {
      const id = req.user.id;
      const role = body.role;
      const user = await firstValueFrom(this.client.send({ cmd: 'updateRole' }, { id, role }));
      const token = await this.jwtService.sign({ id: user.id, role: user.role });
      return { token };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Post('updateUserName')
  async updateUserName(@Req() req, @Body() body: UserNameDto) {
    try {
      const id = req.user.id;
      const username = body.username;
      const user = await firstValueFrom(this.client.send({ cmd: 'updateUserName' }, { id, username }));
      return user;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Post('updatePassword')
  async updatePassword(@Req() req, @Body() body: PasswordDto) {
    try {
      const id = req.user.id;
      const oldPassword = body.oldPassword;
      const newPassword = body.newPassword;
      return await firstValueFrom(this.client.send({ cmd: 'updatePassword' }, { id, oldPassword, newPassword }))
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
