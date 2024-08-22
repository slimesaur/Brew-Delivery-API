import { Injectable, Logger } from '@nestjs/common';
import { z } from 'zod';

import { Either, left, right } from '@/core/either';

import { Encrypter } from '@/domain/application/cryptography';

export const tokenPayloadSchema = z.object({
  sub: z.string().uuid(),
  roles: z.array(z.enum(['admin', 'user', 'employee'])),
  company_id: z.string().uuid().optional(),
});

export type UserPayload = z.infer<typeof tokenPayloadSchema>;

@Injectable()
export class JwtHelper {
  private readonly logger = new Logger(JwtHelper.name);
  constructor(private readonly encrypter: Encrypter) {}

  extractTokenFromHeader(header: string): string {
    const parts = header.split(' ');

    if (parts.length !== 2) {
      return '';
    }

    return parts[1];
  }

  async verifyToken<T extends {}>(token: string): Promise<Either<Error, T>> {
    const response = await this.encrypter.decrypt<T>(token, 'access');

    if (response.isLeft()) {
      this.logger.debug('Error decrypting token');
      return left(response.value);
    }

    return right(response.value);
  }

  validate(payload: UserPayload): Either<Error, UserPayload> {
    try {
      const user = tokenPayloadSchema.parse(payload);

      return right(user);
    } catch (error) {
      this.logger.error('Error parsing token payload');
      this.logger.error(error);

      return left(error as Error);
    }
  }
}
