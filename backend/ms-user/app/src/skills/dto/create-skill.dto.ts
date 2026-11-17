import { IsNotEmpty, IsUUID } from "class-validator";

export class CreateSkillDto {
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  @IsUUID()
  userId: string;
}

export class RemoveSkillDto {
  @IsNotEmpty()
  @IsUUID()
  id: string;

  @IsNotEmpty()
  @IsUUID()
  userId: string;
}
