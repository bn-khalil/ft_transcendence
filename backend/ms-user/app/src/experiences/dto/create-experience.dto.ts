import { IsNotEmpty, IsDate, IsUUID } from "class-validator";

export class CreateExperienceDto {
	@IsNotEmpty()
	title: string;

	@IsNotEmpty()
	company: string;

	@IsNotEmpty()
	contract: string;

	@IsNotEmpty()
	// @IsDate()
	from: string;

	@IsNotEmpty()
	// @IsDate()
	to: string;

	@IsNotEmpty()
	location: string;

	@IsNotEmpty()
	about: string;

	@IsNotEmpty()
	@IsUUID()
	id: string;
}
