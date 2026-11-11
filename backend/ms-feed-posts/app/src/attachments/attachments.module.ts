import { Module } from "@nestjs/common";
import { AttachmentsService } from "./attachments.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AttachmentsEntity } from "./attachment.entity";
import { PostEntity } from "../posts/posts.entity";
import {AttachmentsController} from "./attachments.controller";


@Module(
    {
        controllers:[AttachmentsController],
        providers:[AttachmentsService],
        imports:[TypeOrmModule.forFeature([AttachmentsEntity, PostEntity])],
        exports:[AttachmentsService]
    }
)
export class AttachmentsModule {}
