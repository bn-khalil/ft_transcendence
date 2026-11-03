import {Injectable} from '@nestjs/common';
import type {PostRecord} from "./posts.interface.ts";

@Injectable()
export class PostsService {
    static posts: PostRecord[] = [];

    getPosts(): PostRecord[] {
        return PostsService.posts;
    }

    createPost(title: string, content: string): PostRecord {
        const newPost: PostRecord = {title, content};
        PostsService.posts.push(newPost);
        return newPost;
    }
}