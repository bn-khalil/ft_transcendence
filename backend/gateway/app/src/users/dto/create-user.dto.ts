export class CreateUserDto {}


// import { Transform } from "class-transformer";
// import { IsBoolean, IsNotEmpty, IsEmail, maxLength, Length } from "class-validator";

// export class CreateUserDto 
// {
// 	// @IsNotEmpty()
// 	firstName: string;

// 	// @IsNotEmpty()
// 	lastName: string;

// 	@IsNotEmpty()
// 	@Length(4, 20)
// 	fullName: string;

// 	@IsNotEmpty()
// 	@IsEmail()
// 	@Length(8, 20)
// 	email: string;

// 	@IsNotEmpty()
// 	@Length(8, 20)
// 	password: string;

// 	// @IsNotEmpty()
// 	role: "Job Seeker" | "Employer";

// 	// @IsNotEmpty()
// 	// @Transform(({ value }) => {
// 	// 	if (value === 'true' || value === true) return true;
// 	// 	if (value === 'false' || value === false) return false;
// 	// 	return value;
// 	// })
// 	// @IsBoolean()
// 	// isActive: boolean;

// 	image: string;

// 	number: string;
	
// 	date: Date;
	
// 	gender: string;
// }