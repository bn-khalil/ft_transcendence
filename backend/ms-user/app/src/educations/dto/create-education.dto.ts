import { IsNotEmpty, IsDate, IsUUID } from "class-validator";

export class CreateEducationDto {

	@IsNotEmpty()
	degree: string;

	@IsNotEmpty()
	school: string;

	@IsNotEmpty()
	@IsDate()
	from: Date;

	@IsNotEmpty()
	@IsDate()
	to: Date;

	@IsNotEmpty()
	about: string;

	@IsNotEmpty()
	@IsUUID()
	user: string;

}