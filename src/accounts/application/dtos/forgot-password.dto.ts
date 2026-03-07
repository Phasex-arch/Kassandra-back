import { IsEmail } from '@nestjs/class-validator';

export class ForgotPasswordDto {
  @IsEmail()
  email: string;
}
