import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreatePuskesmaDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  lang: number;

  @IsNotEmpty()
  @IsNumber()
  long: number;
}
