import { Module } from '@nestjs/common';
import { AccountsController } from './presentation/accounts.controller';
import { AccountsService } from './application/accounts.service';
import { USER_REPOSITORY } from './application/ports/user.repository.port';
import { HASH_SERVICE } from './application/ports/hash.service.port';
import { PrismaUserRepositoryAdapter } from './infra/repository/prisma-user.repository.adapter';
import { Argon2HashAdapter } from './infra/crypto/argon2-hash.adapter';

@Module({
  controllers: [AccountsController],
  providers: [
    AccountsService,
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepositoryAdapter,
    },
    {
      provide: HASH_SERVICE,
      useClass: Argon2HashAdapter,
    },
  ],
  exports: [USER_REPOSITORY, HASH_SERVICE],
})
export class AccountsModule {}
