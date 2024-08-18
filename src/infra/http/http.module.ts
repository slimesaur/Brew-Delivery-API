import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module';
import { CryptographyModule } from '../cryptography/cryptography.module';
import { StorageModule } from '../storage/storage.module';
import { ValidatorModule } from '../validator/validator.module';
import { AuthModule } from '../auth/auth.module';

import * as Controllers from './controllers';
import * as UseCases from '@/domain/application/use-cases';

@Module({
  imports: [
    DatabaseModule,
    CryptographyModule,
    StorageModule,
    ValidatorModule,
    AuthModule,
  ],
  controllers: [...Object.values(Controllers)],
  providers: [...Object.values(UseCases)],
})
export class HttpModule {}
