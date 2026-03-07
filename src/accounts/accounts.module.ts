import { Module } from '@nestjs/common';
import { PresentationController } from './presentation/presentation.controller';
import { Service } from './application/.service';
import {
  IUserRepository,
  USER_REPOSITORY,
} from './application/ports/user.repository.port';
import { PrismaUserRepositoryAdapter } from './infra/repository/prisma-user.repository.adapter';

@Module({
  imports: [],
  controllers: [PresentationController],
  providers: [
    Service,
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepositoryAdapter,
    },
  ],
})
export class AccountsModule {}
