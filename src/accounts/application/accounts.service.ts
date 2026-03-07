import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { IUserRepository } from './ports/user.repository.port';
import { USER_REPOSITORY } from './ports/user.repository.port';
import type { IHashService } from './ports/hash.service.port';
import { HASH_SERVICE } from './ports/hash.service.port';
import { User } from '../domain/user';
import { ICreateUserDto } from './dtos/create-user.dto';
import { IActivateUserDto } from './dtos/activate-user.dto';
import { IResetPasswordDto } from './dtos/reset-password.dto';
import { IUpdateUserDto } from './dtos/update-user.dto';

@Injectable()
export class AccountsService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
    @Inject(HASH_SERVICE) private readonly hashService: IHashService,
  ) {}

  async register(dto: ICreateUserDto): Promise<User> {
    const [byEmail, byUsername] = await Promise.all([
      this.userRepo.findByEmail(dto.email),
      this.userRepo.findByUsername(dto.username),
    ]);

    if (byEmail) throw new ConflictException('Email já cadastrado');
    if (byUsername) throw new ConflictException('Username já cadastrado');

    const passwordHash = await this.hashService.hash(dto.password);

    const user = new User();
    user.createUser({ email: dto.email, passwordHash, username: dto.username });

    return this.userRepo.save(user);
  }

  async activate(dto: IActivateUserDto): Promise<void> {
    const user = await this.userRepo.findByActivationToken(dto.activationToken);
    if (!user) throw new NotFoundException('Token de ativação não encontrado');

    user.activate(dto.activationToken);
    await this.userRepo.save(user);
  }

  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) return;

    user.generateResetPasswordToken();
    await this.userRepo.save(user);
  }

  async resetPassword(dto: IResetPasswordDto): Promise<void> {
    const user = await this.userRepo.findByResetPasswordToken(dto.resetPasswordToken);
    if (!user) throw new NotFoundException('Token de redefinição não encontrado');

    const newHash = await this.hashService.hash(dto.password);
    user.resetPassword(dto.resetPasswordToken, newHash);
    await this.userRepo.save(user);
  }

  async getProfile(userId: number): Promise<Omit<ReturnType<User['toPersistence']>, 'password'>> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundException('Usuário não encontrado');

    const { password, ...profile } = user.toPersistence();
    return profile;
  }

  async updateProfile(userId: number, dto: IUpdateUserDto): Promise<void> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundException('Usuário não encontrado');

    let passwordHash: string | undefined;
    if (dto.password) {
      passwordHash = await this.hashService.hash(dto.password);
    }

    user.updateProfile({
      email: dto.email,
      passwordHash,
      username: dto.username,
      avatar: dto.avatar,
      phone: dto.phone,
      address: dto.address,
      city: dto.city,
      state: dto.state,
    });

    await this.userRepo.save(user);
  }
}
