import { IsString } from '@nestjs/class-validator';

export class LoginDto {
  @IsString()
  identifier: string;

  @IsString()
  password: string;
}
