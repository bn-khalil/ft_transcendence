import {Injectable, NotFoundException} from '@nestjs/common';
import {InjectRepository} from "@nestjs/typeorm";
import { Repository } from 'typeorm';
import { PostEntity } from './posts.entity';




@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(PostEntity)
        private readonly postRepository: Repository<PostEntity>,
    ) {}

    
    getPosts(): Promise<PostEntity[]> {
        return this.postRepository.find();
    }

    createPost(title: string, content: string, authorId: string): Promise<PostEntity> {
        const newPost = this.postRepository.create({title, content, authorId});
        return this.postRepository.save(newPost);
    }

    async getPostById(id: string): Promise<PostEntity> {
        const post = await this.postRepository.findOne({where: {id}});
        if (!post) {
            throw new NotFoundException(`Post not found`);
        }
        return post;
    }
}