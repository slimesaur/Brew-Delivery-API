import { Uploader } from '@/domain/application/storage/uploader';
import { Module } from '@nestjs/common';

import { EnvModule } from '../env/env.module';
import { LocalStorage } from './local-storage';
// import { R2Storage } from './r2-storage';

@Module({
  imports: [EnvModule],
  providers: [
    {
      provide: Uploader,
      useClass: LocalStorage,
    },
  ],
  exports: [Uploader],
})
export class StorageModule {}
