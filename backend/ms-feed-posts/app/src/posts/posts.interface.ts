

export interface PostRecord {
    id: string;
    authorId: string;
    content: string;
    commentsCount?: number;
    likesCount?: number;
    createdAt?: Date;
    updatedAt?: Date;
}

