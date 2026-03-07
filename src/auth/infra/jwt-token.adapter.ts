import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { ITokenService, TokenPayload } from '../application/ports/token.service.port';

function toSeconds(value: string): number {
  const match = value.match(/^(\d+)\s*(s|m|h|d)$/);
  if (!match) return 900;
  const num = parseInt(match[1], 10);
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  return num * (multipliers[match[2]] ?? 60);
}

@Injectable()
export class JwtTokenAdapter implements ITokenService {
  private readonly accessSecret: string;
  private readonly accessExpiresIn: number;
  private readonly refreshSecret: string;
  private readonly refreshExpiresIn: number;

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {
    this.accessSecret = this.config.getOrThrow<string>('JWT_ACCESS_SECRET');
    this.accessExpiresIn = toSeconds(this.config.get<string>('JWT_ACCESS_EXPIRATION', '15m'));
    this.refreshSecret = this.config.getOrThrow<string>('JWT_REFRESH_SECRET');
    this.refreshExpiresIn = toSeconds(this.config.get<string>('JWT_REFRESH_EXPIRATION', '7d'));
  }

  async signAccessToken(payload: TokenPayload): Promise<string> {
    return this.jwt.signAsync({ ...payload }, {
      secret: this.accessSecret,
      expiresIn: this.accessExpiresIn,
    });
  }

  async signRefreshToken(payload: TokenPayload): Promise<string> {
    return this.jwt.signAsync({ ...payload }, {
      secret: this.refreshSecret,
      expiresIn: this.refreshExpiresIn,
    });
  }

  async verifyAccessToken(token: string): Promise<TokenPayload> {
    return this.jwt.verifyAsync<TokenPayload>(token, {
      secret: this.accessSecret,
    });
  }

  async verifyRefreshToken(token: string): Promise<TokenPayload> {
    return this.jwt.verifyAsync<TokenPayload>(token, {
      secret: this.refreshSecret,
    });
  }
}
