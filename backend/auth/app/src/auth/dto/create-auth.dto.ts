
import { IsNotEmpty, IsEmail, IsEnum } from "class-validator";
import { UserRole } from "../role.enum";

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

	@IsNotEmpty()
	@IsEnum(UserRole, {message: 'role must be USER or COMPANY',})
	role: UserRole;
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
	@IsEnum(UserRole, {message: 'role must be USER or COMPANY',})
	role: UserRole;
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