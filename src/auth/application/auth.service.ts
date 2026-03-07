import {
  Inject,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { IUserRepository } from '../../accounts/application/ports/user.repository.port';
import { USER_REPOSITORY } from '../../accounts/application/ports/user.repository.port';
import type { IHashService } from '../../accounts/application/ports/hash.service.port';
import { HASH_SERVICE } from '../../accounts/application/ports/hash.service.port';
import type { ITokenService, TokenPayload } from './ports/token.service.port';
import { TOKEN_SERVICE } from './ports/token.service.port';
import type { IRefreshTokenRepository } from './ports/refresh-token.repository.port';
import { REFRESH_TOKEN_REPOSITORY } from './ports/refresh-token.repository.port';
import { UserStatus } from '../../accounts/domain/user';

function parseDuration(value: string): number {
  const match = value.match(/^(\d+)\s*(s|m|h|d)$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const num = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers: Record<string, number> = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return num * (multipliers[unit] ?? 86_400_000);
}

@Injectable()
export class AuthService {
  private readonly refreshExpirationMs: number;

  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
    @Inject(HASH_SERVICE) private readonly hashService: IHashService,
    @Inject(TOKEN_SERVICE) private readonly tokenService: ITokenService,
    @Inject(REFRESH_TOKEN_REPOSITORY) private readonly refreshRepo: IRefreshTokenRepository,
    private readonly config: ConfigService,
  ) {
    const raw = this.config.get<string>('JWT_REFRESH_EXPIRATION', '7d');
    this.refreshExpirationMs = parseDuration(raw);
  }

  async login(identifier: string, password: string) {
    const user =
      (await this.userRepo.findByEmail(identifier)) ??
      (await this.userRepo.findByUsername(identifier));

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const passwordValid = await this.hashService.compare(password, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException('Conta não ativada');
    }

    return this.issueTokens(user.id, user.email, user.role);
  }

  async refresh(refreshToken: string) {
    let payload: TokenPayload;
    try {
      payload = await this.tokenService.verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedException('Refresh token inválido');
    }

    const stored = await this.refreshRepo.findByToken(refreshToken);
    if (!stored || stored.expiresAt < new Date()) {
      if (stored) await this.refreshRepo.deleteByToken(refreshToken);
      throw new UnauthorizedException('Refresh token expirado ou revogado');
    }

    await this.refreshRepo.deleteByToken(refreshToken);

    return this.issueTokens(payload.sub, payload.email, payload.role);
  }

  async logout(refreshToken: string): Promise<void> {
    await this.refreshRepo.deleteByToken(refreshToken);
  }

  private async issueTokens(userId: number, email: string, role: string) {
    const payload: TokenPayload = { sub: userId, email, role };

    const [accessToken, newRefreshToken] = await Promise.all([
      this.tokenService.signAccessToken(payload),
      this.tokenService.signRefreshToken(payload),
    ]);

    const expiresAt = new Date(Date.now() + this.refreshExpirationMs);
    await this.refreshRepo.save(userId, newRefreshToken, expiresAt);

    return { accessToken, refreshToken: newRefreshToken };
  }
}
