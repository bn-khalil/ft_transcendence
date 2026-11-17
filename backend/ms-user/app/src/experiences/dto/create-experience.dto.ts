import { IsNotEmpty, IsUUID, IsDateString } from "class-validator";

export class CreateExperienceDto {
  @IsNotEmpty()
  title: string;

  @IsNotEmpty()
  company: string;

  @IsNotEmpty()
  contract: string;

  @IsNotEmpty()
  @IsDateString()
  from: string;

  @IsNotEmpty()
  @IsDateString()
  to: string;

  @IsNotEmpty()
  location: string;

  @IsNotEmpty()
  about: string;

  @IsNotEmpty()
  @IsUUID()
  userId: string;
}


export class RemoveExperienceDto {
  @IsNotEmpty()
  @IsUUID()
  id: string;

  @IsNotEmpty()
  @IsUUID()
  userId: string;
}
