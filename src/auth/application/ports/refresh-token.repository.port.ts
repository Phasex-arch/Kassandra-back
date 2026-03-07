export const REFRESH_TOKEN_REPOSITORY = Symbol('IRefreshTokenRepository');

export interface StoredRefreshToken {
  id: number;
  token: string;
  userId: number;
  expiresAt: Date;
  createdAt: Date;
}

export interface IRefreshTokenRepository {
  save(userId: number, token: string, expiresAt: Date): Promise<StoredRefreshToken>;
  findByToken(token: string): Promise<StoredRefreshToken | null>;
  deleteByToken(token: string): Promise<void>;
  deleteAllByUserId(userId: number): Promise<void>;
}
