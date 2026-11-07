import {Injectable, NotFoundException, ForbiddenException, BadRequestException} from '@nestjs/common';
import {InjectRepository} from "@nestjs/typeorm";
import { Repository } from 'typeorm';
import { PostEntity } from './posts.entity';
import { UpdatePostDto } from './posts.dto';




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

    async deletePostById(id: string, authorId:string): Promise<void> {
        const post = await this.getPostById(id);
        if (post.authorId !== authorId)
            throw new ForbiddenException('you cannot delete this post')
        await this.postRepository.remove(post);
    }

    async updatePostById(id: string, updatePostDto: UpdatePostDto, authorId: string): Promise<PostEntity> {
        if (updatePostDto.title === undefined && updatePostDto.content === undefined) {
            throw new BadRequestException('Provide title or content');
        }
        const post = await this.getPostById(id);
        if (post.authorId !== authorId) {
            throw new ForbiddenException('you cannot update this post');
        }
        if (updatePostDto.title !== undefined) post.title = updatePostDto.title;
        if (updatePostDto.content !== undefined) post.content = updatePostDto.content;
        return this.postRepository.save(post);
    }

}
