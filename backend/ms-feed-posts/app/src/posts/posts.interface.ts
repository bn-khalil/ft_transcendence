

export interface PostRecord {
    id: string;
    authorId?: string;
    title: string;
    content: string;
    commentsCount?: number;
    likesCount?: number;
    createdAt?: Date;
    updatedAt?: Date;

}

