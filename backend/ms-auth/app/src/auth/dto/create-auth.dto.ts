
import { IsNotEmpty, IsEmail, IsEnum, Length } from "class-validator";
import { UserRole } from "../role.enum";

export class CreateAuthDto { }

export class SignInDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @Length(8, 20)
  password: string;
}

export class SignUpDto {
  @IsNotEmpty()
  @Length(4, 20)
  username: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @Length(8, 20)
  password: string;

  @IsNotEmpty()
  @IsEnum(UserRole, { message: 'role must be USER or COMPANY', })
  role: UserRole;
}

export class EmailDto {
  @IsNotEmpty()
  id: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;
}

export class RoleDto {
  @IsNotEmpty()
  id: string;

  @IsNotEmpty()
  @IsEnum(UserRole, { message: 'role must be USER or COMPANY', })
  role: UserRole;
}


export class UserNameDto {
  @IsNotEmpty()
  id: string;

  @IsNotEmpty()
  @Length(4, 20)
  username: string;
}

export class PasswordDto {
  @IsNotEmpty()
  id: string;

  @IsNotEmpty()
  @Length(8, 20)
  oldPassword: string;

  @IsNotEmpty()
  @Length(8, 20)
  newPassword: string;
}

export class GoogleDto {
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