import { IsNotEmpty, IsEmail, Length, IsDate, IsNumber, IsPhoneNumber } from "class-validator";

export class CreateUserDto 
{
	@IsNotEmpty()
	firstName: string;

	@IsNotEmpty()
	lastName: string;

	// @IsNotEmpty()
	// @Length(4, 20)
	// fullName: string;

	// @IsNotEmpty()
	// @IsEmail()
	// @Length(8, 20)
	// email: string;

	// @IsNotEmpty()
	// @Length(8, 20)
	// password: string;

	// role: "Job Seeker" | "Employer";

	// image: string;

	@IsNotEmpty()
	number: string;
	
	@IsNotEmpty()
	@IsDate()
	date: Date;
	
	@IsNotEmpty()
	gender: string;
}