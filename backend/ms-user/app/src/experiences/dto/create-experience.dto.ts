import { IsNotEmpty, IsDate, IsUUID } from "class-validator";

export class CreateExperienceDto {
	@IsNotEmpty()
	title: string;

	@IsNotEmpty()
	company: string;

	@IsNotEmpty()
	contract: string;

	@IsNotEmpty()
	@IsDate()
	from: Date;

	@IsNotEmpty()
	@IsDate()
	to: Date;

	@IsNotEmpty()
	location: string;

	@IsNotEmpty()
	about: string;

	@IsNotEmpty()
	@IsUUID()
	user: string;
}
