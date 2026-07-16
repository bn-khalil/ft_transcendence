import { IsEmail, IsNotEmpty, Length } from "@nestjs/class-validator";

export class CreateAuthDto {}



// import { Transform } from "class-transformer";
// import { IsBoolean, IsNotEmpty, IsEmail } from "class-validator";

// export class CreateAuthDto {}


export class SignInDto 
{
	@IsNotEmpty()
	@IsEmail()
	email: string;

	@IsNotEmpty()
	password: string;
}


export class CreateUserDto 
{
	// @IsNotEmpty()
	firstName: string;

	// @IsNotEmpty()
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

	// @IsNotEmpty()
	role: "Job Seeker" | "Employer";

	// @IsNotEmpty()
	// @Transform(({ value }) => {
	// 	if (value === 'true' || value === true) return true;
	// 	if (value === 'false' || value === false) return false;
	// 	return value;
	// })
	// @IsBoolean()
	// isActive: boolean;

	image: string;

	number: string;
	
	date: Date;
	
	gender: string;
}