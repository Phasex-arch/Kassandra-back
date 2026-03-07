import { Injectable } from '@nestjs/common';
import { User, UserRole, UserStatus } from '../../domain/user';
import { PrismaService } from '../../../../prisma/prisma.service';
import { IUserRepository } from '../../application/ports/user.repository.port';
import { UserRole as PrismaUserRole, UserStatus as PrismaUserStatus } from '../../../../generated/prisma/enums';

const PRISMA_TO_DOMAIN_ROLE: Record<string, UserRole> = {
  ADMIN: UserRole.ADMIN,
  USER: UserRole.USER,
};

const PRISMA_TO_DOMAIN_STATUS: Record<string, UserStatus> = {
  ACTIVE: UserStatus.ACTIVE,
  INACTIVE: UserStatus.INACTIVE,
};

const DOMAIN_TO_PRISMA_ROLE: Record<UserRole, PrismaUserRole> = {
  [UserRole.ADMIN]: PrismaUserRole.ADMIN,
  [UserRole.USER]: PrismaUserRole.USER,
};

const DOMAIN_TO_PRISMA_STATUS: Record<UserStatus, PrismaUserStatus> = {
  [UserStatus.ACTIVE]: PrismaUserStatus.ACTIVE,
  [UserStatus.INACTIVE]: PrismaUserStatus.INACTIVE,
};

@Injectable()
export class PrismaUserRepositoryAdapter implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(user: User): Promise<User> {
    const data = user.toPersistence();
    const prismaRole = DOMAIN_TO_PRISMA_ROLE[data.role];
    const prismaStatus = DOMAIN_TO_PRISMA_STATUS[data.status];

    if (user.id === 0) {
      // Apenas o essencial - role, status, avatar, phone, etc. vêm dos defaults do schema
      const created = await this.prisma.user.create({
        data: {
          email: data.email,
          password: data.password,
          username: data.username,
          activationToken: data.activationToken || null,
          activationTokenExpiresAt: data.activationTokenExpiresAt,
        },
      });
      return this.toDomain(created);
    }

    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        email: data.email,
        password: data.password,
        username: data.username,
        role: prismaRole,
        status: prismaStatus,
        avatar: data.avatar || null,
        phone: data.phone || null,
        address: data.address || null,
        city: data.city || null,
        state: data.state || null,
        activationToken: data.activationToken || null,
        activationTokenExpiresAt: data.activationTokenExpiresAt,
        resetPasswordToken: data.resetPasswordToken || null,
        resetPasswordTokenExpiresAt: data.resetPasswordTokenExpiresAt,
        updatedAt: data.updatedAt,
      },
    });
    return this.toDomain(updated);
  }

  async findById(id: number): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { email } });
    return row ? this.toDomain(row) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { username } });
    return row ? this.toDomain(row) : null;
  }

  async findByActivationToken(token: string): Promise<User | null> {
    const row = await this.prisma.user.findFirst({ where: { activationToken: token } });
    return row ? this.toDomain(row) : null;
  }

  async findByResetPasswordToken(token: string): Promise<User | null> {
    const row = await this.prisma.user.findFirst({ where: { resetPasswordToken: token } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(): Promise<User[]> {
    const rows = await this.prisma.user.findMany();
    return rows.map((row) => this.toDomain(row));
  }

  async delete(id: number): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  private toDomain(row: {
    id: number;
    email: string;
    password: string;
    username: string;
    role: string;
    status: string;
    avatar: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    createdAt: Date;
    updatedAt: Date;
    activationToken: string | null;
    activationTokenExpiresAt: Date | null;
    resetPasswordToken: string | null;
    resetPasswordTokenExpiresAt: Date | null;
  }): User {
    const user = new User();
    user.id = row.id;
    user.email = row.email;
    user.password = row.password;
    user.username = row.username;
    user.role = PRISMA_TO_DOMAIN_ROLE[row.role] ?? UserRole.USER;
    user.status = PRISMA_TO_DOMAIN_STATUS[row.status] ?? UserStatus.INACTIVE;
    user.avatar = row.avatar ?? '';
    user.phone = row.phone ?? '';
    user.address = row.address ?? '';
    user.city = row.city ?? '';
    user.state = row.state ?? '';
    user.createdAt = row.createdAt;
    user.updatedAt = row.updatedAt;
    user.activationToken = row.activationToken ?? '';
    user.activationTokenExpiresAt = row.activationTokenExpiresAt;
    user.resetPasswordToken = row.resetPasswordToken ?? '';
    user.resetPasswordTokenExpiresAt = row.resetPasswordTokenExpiresAt;
    return user;
  }
}
