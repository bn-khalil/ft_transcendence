
import { Transform } from "class-transformer";
import { IsBoolean, IsNotEmpty, IsEmail, IsString, IsStrongPassword, IsNumber, IsPositive, isEnum, IsEnum } from "class-validator";

export class CreateAuthDto {}
 enum Role {
  USER = 'Job Seeker',
  COMPANY = 'Company',
}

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

	@IsNotEmpty()
	@IsEnum(Role)
	role: Role;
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
	@IsEnum(Role)
	role: Role;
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