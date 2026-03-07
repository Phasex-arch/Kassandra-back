import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { IHashService } from '../../application/ports/hash.service.port';

@Injectable()
export class Argon2HashAdapter implements IHashService {
  async hash(plain: string): Promise<string> {
    return argon2.hash(plain);
  }

  async compare(plain: string, hashed: string): Promise<boolean> {
    return argon2.verify(hashed, plain);
  }
}
