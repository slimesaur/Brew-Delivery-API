import { Uploader } from '@/domain/application/storage/uploader';
import { Module, Provider } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { resolve } from 'path';

import { EnvModule } from '../env/env.module';
import { EnvService } from '../env/env.service';
import { LocalStorage } from './local-storage';
import { R2Storage } from './r2-storage';

const uploaderProvider: Provider = {
  provide: Uploader,
  inject: [EnvService, LocalStorage, R2Storage],
  useFactory: (
    env: EnvService,
    localStorage: LocalStorage,
    r2Storage: R2Storage,
  ) => {
    const provider = env.get('STORAGE_PROVIDER');
    if (provider === 'local') {
      return localStorage;
    } else if (provider === 'r2') {
      return r2Storage;
    } else {
      throw new Error(`Unknown STORAGE_PROVIDER: ${provider}`);
    }
  },
};

@Module({
  imports: [
    ServeStaticModule.forRootAsync({
      imports: [EnvModule],
      inject: [EnvService],
      useFactory: (env: EnvService) => {
        return env.get('STORAGE_PROVIDER') === 'r2'
          ? []
          : [
              {
                rootPath: resolve(env.get('STORAGE_LOCAL_PATH') || 'tmp'),
                serveRoot: '/images',
              },
            ];
      },
    }),
    EnvModule,
  ],
  providers: [LocalStorage, R2Storage, uploaderProvider],
  exports: [Uploader],
})
export class StorageModule {}
