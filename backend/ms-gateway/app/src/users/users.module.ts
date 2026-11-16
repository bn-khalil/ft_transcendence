import { BadRequestException, Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'USER_SERVICE',
        transport: Transport.TCP,
        options: {
          host: 'ms-user',
          port: 3000,
        },
      },
    ]),
    MulterModule.register({
      storage: diskStorage({
        destination: `./uploads`,
        filename: (req, file, cb) => {
          const filename = `${Date.now()}-${file.originalname}`;
          file.filename = filename;
          cb(null, filename);
        },
      }),

      limits: {
        fileSize: 5 * 1024 * 1024,
      },

      fileFilter: (req, file, cb) => {
        const allowedTypes = [
          'image/jpeg',
          'image/png',
          'image/jpg',
        ];

        if (allowedTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Only JPG and PNG files are allowed'), false);
        }
      },
    }),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [ClientsModule]
})
export class UsersModule { }