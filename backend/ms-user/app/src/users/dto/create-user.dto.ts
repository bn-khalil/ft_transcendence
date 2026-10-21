import { IsNotEmpty, Length, IsDate, IsEnum, Matches, IsDateString } from "class-validator";
import { UserGender } from "../gender.enum";

export class CreateUserDto 
{
	@IsNotEmpty()
	@Length(4, 20)
	firstname: string;

	@IsNotEmpty()
	@Length(4, 20)
	lastname: string;

	@IsNotEmpty()
	@Matches(/^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$/, {message : 'Phone number must contain only numbers'})
	number: string;
	
	@IsNotEmpty()
	@IsDateString()
	date: Date;
	
	@IsNotEmpty()
	@IsEnum(UserGender, {message: 'role must be MALE or FEMALE',})
	gender: UserGender;

	@IsNotEmpty()
	@Length(4, 20)
	headline: string

	@IsNotEmpty()
	@Length(4, 20)
	location: string
}

export class UpdateDto 
{
	@IsNotEmpty()
	id : string;

	@IsNotEmpty()
	@Length(4, 20)
	firstname: string;

	@IsNotEmpty()
	@Length(4, 20)
	lastname: string;

	@IsNotEmpty()
	@Matches(/^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$/, {message : 'Phone number must contain only numbers'})
	number: string;
	
	@IsNotEmpty()
	@IsDateString()
	date: Date;
	
	@IsNotEmpty()
	@IsEnum(UserGender, {message: 'role must be MALE or FEMALE',})
	gender: UserGender;

	@IsNotEmpty()
	@Length(4, 20)
	headline: string

	@IsNotEmpty()
	@Length(4, 20)
	location: string
}

export class AboutDto 
{
	@IsNotEmpty()
	id: string;

	@IsNotEmpty()
	@Length(10, 500)
	about: string;
}