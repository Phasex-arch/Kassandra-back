import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AccountsModule } from '../accounts/accounts.module';
import { AuthService } from './application/auth.service';
import { TOKEN_SERVICE } from './application/ports/token.service.port';
import { REFRESH_TOKEN_REPOSITORY } from './application/ports/refresh-token.repository.port';
import { JwtTokenAdapter } from './infra/jwt-token.adapter';
import { PrismaRefreshTokenRepositoryAdapter } from './infra/prisma-refresh-token.repository.adapter';
import { AuthController } from './presentation/auth.controller';
import { AuthGuard } from './auth.guard';

@Module({
  imports: [AccountsModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthGuard,
    {
      provide: TOKEN_SERVICE,
      useClass: JwtTokenAdapter,
    },
    {
      provide: REFRESH_TOKEN_REPOSITORY,
      useClass: PrismaRefreshTokenRepositoryAdapter,
    },
  ],
  exports: [AuthGuard, TOKEN_SERVICE],
})
export class AuthModule {}
