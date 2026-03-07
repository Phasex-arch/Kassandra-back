import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AccountsService } from '../application/accounts.service';
import {
  CreateUserDto,
  ActivateUserDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from '../application/dtos';
import type { IUpdateUserDto } from '../application/dtos/update-user.dto';
import { AuthGuard } from '../../auth/auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { TokenPayload } from '../../auth/application/ports/token.service.port';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post('register')
  async register(@Body() dto: CreateUserDto) {
    const user = await this.accountsService.register(dto);
    const { password, ...result } = user.toPersistence();
    return result;
  }

  @Post('activate')
  @HttpCode(HttpStatus.OK)
  async activate(@Body() dto: ActivateUserDto) {
    await this.accountsService.activate(dto);
    return { message: 'Conta ativada com sucesso' };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.accountsService.requestPasswordReset(dto.email);
    return { message: 'Se o email existir, um token de redefinição foi gerado' };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.accountsService.resetPassword(dto);
    return { message: 'Senha redefinida com sucesso' };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async getProfile(@CurrentUser() user: TokenPayload) {
    return this.accountsService.getProfile(user.sub);
  }

  @Patch('me')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateProfile(
    @CurrentUser() user: TokenPayload,
    @Body() dto: IUpdateUserDto,
  ) {
    await this.accountsService.updateProfile(user.sub, dto);
    return { message: 'Perfil atualizado com sucesso' };
  }
}
