
import { Transform } from "class-transformer";
import { IsBoolean, IsNotEmpty, IsEmail, IsString, IsStrongPassword, IsNumber, IsPositive } from "class-validator";

export class CreateAuthDto {}


export class SignInDto 
{
	@IsNotEmpty()
	@IsEmail()
	email: string;

	@IsNotEmpty()
	password: string;
}

export class SignUpDto 
{
	@IsNotEmpty()
	username: string;

	@IsNotEmpty()
	@IsEmail()
	email: string;

	@IsNotEmpty()
	password: string;
}

export class EmailDto 
{
	
	@IsNotEmpty()
	id: number;

	@IsNotEmpty()
	@IsEmail()
	email: string;
}

export class RoleDto 
{
	
	@IsNotEmpty()
	id: number;

	@IsNotEmpty()
	role: string;
}

export class PasswordDto 
{
	
	@IsNotEmpty()
	id: number;

	@IsNotEmpty()
	oldPassword: string;

	@IsNotEmpty()
	newPassword: string;
}

export class GoogleDto 
{
	
	@IsNotEmpty()
	username: string;

	@IsNotEmpty()
	@IsEmail()
	email: string;

	@IsNotEmpty()
	firstName: string;

	@IsNotEmpty()
	image: string;

	@IsNotEmpty()
	accessToken: string;
}