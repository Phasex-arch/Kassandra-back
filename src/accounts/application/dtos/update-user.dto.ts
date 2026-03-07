/**
 * DTO para atualização de perfil (entrada do controller).
 * O use case faz hash da senha (se fornecida) antes de passar para o domínio.
 */
export interface IUpdateUserDto {
  email?: string;
  password?: string;
  username?: string;
  avatar?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
}
