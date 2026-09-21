import { IsNotEmpty, IsUUID } from "class-validator";

export class CreateSkillDto {

	@IsNotEmpty()
	name: string;

	@IsNotEmpty()
	@IsUUID()
	user: string;
}
