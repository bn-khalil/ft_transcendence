
import { Transform } from "class-transformer";
import { IsBoolean, IsNotEmpty, IsEmail } from "class-validator";

export class CreateAuthDto {}


export class SignInDto 
{
	@IsNotEmpty()
	@IsEmail()
	email: string;

	@IsNotEmpty()
	password: string;
}