import { IsString } from '@nestjs/class-validator';

/**
 * DTO para ativação de usuário (entrada do controller).
 */
export interface IActivateUserDto {
  activationToken: string;
}

export class ActivateUserDto implements IActivateUserDto {
  @IsString()
  activationToken: string;
}
