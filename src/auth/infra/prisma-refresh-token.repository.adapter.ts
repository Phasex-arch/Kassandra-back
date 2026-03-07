import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import {
  IRefreshTokenRepository,
  StoredRefreshToken,
} from '../application/ports/refresh-token.repository.port';

@Injectable()
export class PrismaRefreshTokenRepositoryAdapter implements IRefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(userId: number, token: string, expiresAt: Date): Promise<StoredRefreshToken> {
    return this.prisma.refreshToken.create({
      data: { userId, token, expiresAt },
    });
  }

  async findByToken(token: string): Promise<StoredRefreshToken | null> {
    return this.prisma.refreshToken.findUnique({ where: { token } });
  }

  async deleteByToken(token: string): Promise<void> {
    await this.prisma.refreshToken.delete({ where: { token } }).catch(() => {});
  }

  async deleteAllByUserId(userId: number): Promise<void> {
    await this.prisma.refreshToken.deleteMany({ where: { userId } });
  }
}
