import { Uploader } from '@/domain/application/storage/uploader';
import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { resolve } from 'path';

import { EnvModule } from '../env/env.module';
import { EnvService } from '../env/env.service';
// import { LocalStorage } from './local-storage';
import { R2Storage } from './r2-storage';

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
  providers: [
    {
      provide: Uploader,
      useClass: R2Storage,
    },
  ],
  exports: [Uploader],
})
export class StorageModule {}
