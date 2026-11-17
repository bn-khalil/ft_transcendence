import { IsNotEmpty, Length, IsEnum, Matches, IsDateString, MaxDate, MinDate } from "class-validator";
import { UserGender } from "../gender.enum";

export class CreateUserDto {
  @IsNotEmpty()
  @Length(4, 20)
  firstname: string;

  @IsNotEmpty()
  @Length(4, 20)
  lastname: string;

  @IsNotEmpty()
  @Matches(/^\+[0-9]+$/, { message: 'Invalid phone number. Example: +212612345678' })
  number: string;

  @IsNotEmpty()
  @IsDateString()
  date: string;

  @IsNotEmpty()
  @IsEnum(UserGender, { message: 'role must be MALE or FEMALE', })
  gender: UserGender;

  @IsNotEmpty()
  @Length(4, 20)
  headline: string

  @IsNotEmpty()
  @Length(4, 20)
  location: string
}

export class UpdateDto {
  @IsNotEmpty()
  id: string;

  @IsNotEmpty()
  @Length(4, 20)
  firstname: string;

  @IsNotEmpty()
  @Length(4, 20)
  lastname: string;

  @IsNotEmpty()
  @Matches(/^\+[0-9]+$/, { message: 'Invalid phone number. Example: +212612345678' })
  number: string;

  @IsNotEmpty()
  @IsDateString()
  date: string;

  @IsNotEmpty()
  @IsEnum(UserGender, { message: 'role must be MALE or FEMALE', })
  gender: UserGender;

  @IsNotEmpty()
  @Length(4, 20)
  headline: string

  @IsNotEmpty()
  @Length(4, 20)
  location: string
}

export class AboutDto {
  @IsNotEmpty()
  id: string;

  @IsNotEmpty()
  @Length(10, 500)
  about: string;
}

export class SearchDto {
  @IsNotEmpty()
  val: string;
}