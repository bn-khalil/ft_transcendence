import { IsNotEmpty, IsEmail, Length } from "class-validator";

export class CreateUserDto 
{
	firstName: string;

	lastName: string;

	@IsNotEmpty()
	@Length(4, 20)
	fullName: string;

	@IsNotEmpty()
	@IsEmail()
	@Length(8, 20)
	email: string;

	@IsNotEmpty()
	@Length(8, 20)
	password: string;

	role: "Job Seeker" | "Employer";

	image: string;

	number: string;
	
	date: Date;
	
	gender: string;
}