import { IsNotEmpty, IsUUID, IsDateString } from "class-validator";

export class CreateEducationDto {

  @IsNotEmpty()
  degree: string;

  @IsNotEmpty()
  school: string;

  @IsNotEmpty()
  @IsDateString()
  from: string;

  @IsNotEmpty()
  @IsDateString()
  to: string;

  @IsNotEmpty()
  about: string;

  @IsNotEmpty()
  @IsUUID()
  userId: string;
}

export class RemoveEducationDto {
  @IsNotEmpty()
  @IsUUID()
  id: string;

  @IsNotEmpty()
  @IsUUID()
  userId: string;
}
