import { Controller } from '@nestjs/common';
import { UsersService } from './users.service';
import { AboutDto, SearchDto, UpdateDto } from './dto/create-user.dto';
import { MessagePattern } from '@nestjs/microservices';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @MessagePattern({ cmd: 'link' })
  link(id: string) {
    return this.usersService.link(id);
  }

  @MessagePattern({ cmd: 'profile' })
  getProfile(id: string) {
    return this.usersService.profile(id);
  }

  @MessagePattern({ cmd: 'profile_id' })
  getProfileId(id: string) {
    return this.usersService.profileID(id);
  }

  @MessagePattern({ cmd: 'remove' })
  remove(id: string) {
    return this.usersService.remove(id);
  }

  @MessagePattern({ cmd: 'update' })
  update(Data: UpdateDto) {
    return this.usersService.update(Data);
  }

  @MessagePattern({ cmd: 'uploadFile' })
  uploadFile(Data: any) {
    return this.usersService.upload(Data.id, Data.file);
  }

  @MessagePattern({ cmd: 'updateAbout' })
  updateAbout(aboutDto: AboutDto) {
    return this.usersService.updateAbout(aboutDto);
  }

  @MessagePattern({ cmd: 'searchUsers' })
  searchUsers(searchDto: SearchDto) {
    return this.usersService.searchUsers(searchDto);
  }
}