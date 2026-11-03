import {Get, Controller} from '@nestjs/common';
import {PostsService} from "./posts.service";
import {Post, Body} from '@nestjs/common';
import {CreatePostDto} from "./posts.dto";
import type { PostRecord } from './posts.interface';


@Controller('posts')
export class postsController {
    constructor(private readonly postsService: PostsService) {}

    @Get()
    getPosts(): PostRecord[] {
        return this.postsService.getPosts();
    }

    @Post()
    createPost(@Body() createPostDto: CreatePostDto): PostRecord {
        return this.postsService.createPost(createPostDto.title, createPostDto.content);
    }

}