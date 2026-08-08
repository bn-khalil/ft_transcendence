import { IsNotEmpty, IsEmail, Length } from "class-validator";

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
	date: Date;
	
	@IsNotEmpty()
	gender: string;
}