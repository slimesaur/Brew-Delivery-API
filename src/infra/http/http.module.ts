import { Module } from '@nestjs/common';

import {
  RegisterUserUseCase,
  AuthenticateUserByPasswordUseCase,
  AuthenticateByCodeCodeUseCase,
  AuthenticateRequestCodeUseCase,
} from '@/domain/application/use-cases';
import { ReadNotificationUseCase } from '@/domain/application/use-cases';

import { DatabaseModule } from '../database/database.module';
import { CryptographyModule } from '../cryptography/cryptography.module';
import { StorageModule } from '../storage/storage.module';
import { ValidatorModule } from '../validator/validator.module';
import { AuthModule } from '../auth/auth.module';

import {
  AuthenticatePasswordController,
  AuthenticateCodeController,
  AuthenticateRequestCodeController,
  CreateAccountController,
  ReadNotificationController,
} from './controllers';

@Module({
  imports: [
    DatabaseModule,
    CryptographyModule,
    StorageModule,
    ValidatorModule,
    AuthModule,
  ],
  controllers: [
    AuthenticatePasswordController,
    AuthenticateCodeController,
    AuthenticateRequestCodeController,
    CreateAccountController,
    ReadNotificationController,
  ],
  providers: [
    RegisterUserUseCase,
    AuthenticateUserByPasswordUseCase,
    ReadNotificationUseCase,
    AuthenticateByCodeCodeUseCase,
    AuthenticateRequestCodeUseCase,
  ],
})
export class HttpModule {}
