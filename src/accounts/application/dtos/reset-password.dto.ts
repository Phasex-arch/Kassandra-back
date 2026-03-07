import { IsString, MinLength, MaxLength, Matches } from '@nestjs/class-validator';

/**
 * DTO para redefinição de senha (entrada do controller).
 * O use case faz hash da senha antes de passar para o domínio.
 */
export interface IResetPasswordDto {
  password: string;
  resetPasswordToken: string;
}

export class ResetPasswordDto implements IResetPasswordDto {
  @IsString()
  @MinLength(8)
  @MaxLength(32)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, {
    message:
      'password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number and one special character',
  })
  password: string;

  @IsString()
  resetPasswordToken: string;
}
