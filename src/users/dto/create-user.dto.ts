import { IsEmail, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  password: string;

  @IsUUID()
  @IsNotEmpty()
  role_id: string;

  @IsUUID()
  @IsOptional()
  puskesmas_id?: string | null;
}
