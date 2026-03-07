import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsDate,
  IsOptional,
  IsEnum,
} from '@nestjs/class-validator';
import { randomInt } from 'crypto';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

/** Erros de domínio - para tratamento semântico na aplicação */
export class InvalidActivationTokenError extends Error {
  constructor() {
    super('Token de ativação inválido');
    this.name = 'InvalidActivationTokenError';
  }
}
export class ActivationTokenExpiredError extends Error {
  constructor() {
    super('Token de ativação expirado');
    this.name = 'ActivationTokenExpiredError';
  }
}
export class InvalidResetPasswordTokenError extends Error {
  constructor() {
    super('Token de redefinição de senha inválido');
    this.name = 'InvalidResetPasswordTokenError';
  }
}
export class ResetPasswordTokenExpiredError extends Error {
  constructor() {
    super('Token de redefinição de senha expirado');
    this.name = 'ResetPasswordTokenExpiredError';
  }
}

/** Input para criação de usuário - senha já hasheada pelo use case */
export interface CreateUserInput {
  email: string;
  passwordHash: string;
  username: string;
}

/** Input para atualização de perfil - passwordHash quando alterar senha */
export interface UpdateProfileInput {
  email?: string;
  passwordHash?: string;
  username?: string;
  avatar?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
}

export class User {
  id: number;
  @IsEmail()
  email: string;
  @IsString()
  password: string;
  @IsString()
  username: string;
  @IsEnum(UserRole)
  role: UserRole;
  @IsEnum(UserStatus)
  status: UserStatus;
  @IsString()
  @IsOptional()
  avatar: string;
  @IsString()
  @IsOptional()
  phone: string;
  @IsString()
  @IsOptional()
  address: string;
  @IsString()
  @IsOptional()
  city: string;
  @IsString()
  @IsOptional()
  state: string;
  createdAt: Date;
  @IsDate()
  @IsOptional()
  updatedAt: Date;
  @IsString()
  @IsOptional()
  activationToken: string;
  @IsDate()
  @IsOptional()
  activationTokenExpiresAt: Date | null;
  @IsString()
  @IsOptional()
  resetPasswordToken: string;
  @IsDate()
  @IsOptional()
  resetPasswordTokenExpiresAt: Date | null;

  get isActive(): boolean {
    return this.status === UserStatus.ACTIVE;
  }

  /**
   * Configura o usuário para criação. Senha deve vir já hasheada.
   * Campos como role, status, createdAt, updatedAt são tratados pelo banco (defaults).
   */
  createUser(input: CreateUserInput): this {
    this.id = 0;
    this.email = input.email;
    this.password = input.passwordHash;
    this.username = input.username;
    this.role = UserRole.USER;
    this.status = UserStatus.INACTIVE;
    this.avatar = this.avatar ?? '';
    this.phone = this.phone ?? '';
    this.address = this.address ?? '';
    this.city = this.city ?? '';
    this.state = this.state ?? '';
    this.activationToken = '';
    this.activationTokenExpiresAt = null;
    this.resetPasswordToken = '';
    this.resetPasswordTokenExpiresAt = null;
    this.generateActivationToken();
    return this;
  }

  activate(token: string): void {
    if (this.activationToken !== token) {
      throw new InvalidActivationTokenError();
    }
    if (this.activationTokenExpiresAt && this.activationTokenExpiresAt < new Date()) {
      throw new ActivationTokenExpiredError();
    }
    this.status = UserStatus.ACTIVE;
    this.activationToken = '';
    this.activationTokenExpiresAt = null;
    this.updatedAt = new Date();
  }

  resetPassword(token: string, newPasswordHash: string): void {
    if (this.resetPasswordToken !== token) {
      throw new InvalidResetPasswordTokenError();
    }
    if (this.resetPasswordTokenExpiresAt && this.resetPasswordTokenExpiresAt < new Date()) {
      throw new ResetPasswordTokenExpiredError();
    }
    this.password = newPasswordHash;
    this.resetPasswordToken = '';
    this.resetPasswordTokenExpiresAt = null;
    this.updatedAt = new Date();
  }

  generateActivationToken(): void {
    this.activationToken = randomInt(1000000000, 9999999999).toString();
    this.activationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  }

  generateResetPasswordToken(): void {
    this.resetPasswordToken = randomInt(1000000000, 9999999999).toString();
    this.resetPasswordTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  }

  updateProfile(updates: UpdateProfileInput): void {
    if (updates.email !== undefined) this.email = updates.email;
    if (updates.passwordHash !== undefined) this.password = updates.passwordHash;
    if (updates.username !== undefined) this.username = updates.username;
    if (updates.avatar !== undefined) this.avatar = updates.avatar;
    if (updates.phone !== undefined) this.phone = updates.phone;
    if (updates.address !== undefined) this.address = updates.address;
    if (updates.city !== undefined) this.city = updates.city;
    if (updates.state !== undefined) this.state = updates.state;
    this.updatedAt = new Date();
  }

  toPersistence() {
    return {
      id: this.id,
      email: this.email,
      password: this.password,
      username: this.username,
      role: this.role,
      status: this.status,
      avatar: this.avatar,
      phone: this.phone,
      address: this.address,
      city: this.city,
      state: this.state,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      activationToken: this.activationToken,
      activationTokenExpiresAt: this.activationTokenExpiresAt,
      resetPasswordToken: this.resetPasswordToken,
      resetPasswordTokenExpiresAt: this.resetPasswordTokenExpiresAt,
    };
  }
}
