import {IsNotEmpty, IsString, MaxLength} from 'class-validator';


export class CreatePostDto{
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    title: string;

    @IsString()
    @IsNotEmpty()
    content: string;
}