import { User } from '../../domain/user';

/** Token para injeção do repositório */
export const USER_REPOSITORY = Symbol('IUserRepository');

/**
 * Porta do repositório (Clean Architecture).
 * A lógica de negócio (activate, resetPassword) fica na entidade;
 * o repositório apenas persiste.
 */
export interface IUserRepository {
  save(user: User): Promise<User>;
  findById(id: number): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  delete(id: number): Promise<void>;
}
