import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class SignupDto {
  @IsString()
  @MaxLength(40)
  @MinLength(2)
  name: string;

  @IsEmail()
  @MaxLength(80)
  @MinLength(6)
  email: string;

  @IsString()
  @MaxLength(30)
  @MinLength(8)
  password: string;
}
