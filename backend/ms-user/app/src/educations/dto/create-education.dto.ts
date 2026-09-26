import { IsNotEmpty, IsDate, IsUUID } from "class-validator";

export class CreateEducationDto {

	@IsNotEmpty()
	degree: string;

	@IsNotEmpty()
	school: string;

	@IsNotEmpty()
	// @IsDate()
	from: string;

	@IsNotEmpty()
	// @IsDate()
	to: string;

	@IsNotEmpty()
	about: string;

	@IsNotEmpty()
	@IsUUID()
	id: string;

}