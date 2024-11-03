import { UploadParams, Uploader } from '@/domain/application/storage/uploader';
import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { EnvService } from '../env/env.service';

@Injectable()
export class LocalStorage implements Uploader {
  private tmpDir: string;
  private readonly logger = new Logger(LocalStorage.name);

  constructor(private envService: EnvService) {
    let tmp = this.envService.get('STORAGE_LOCAL_PATH');

    if (tmp) {
      tmp = resolve(tmp);
    } else {
      tmp = resolve(__dirname, '..', '..', '..', 'tmp');
    }

    this.tmpDir = tmp;
  }

  async upload({
    fileName,
    body,
    customUrl,
  }: UploadParams): Promise<{ url: string }> {
    const uniqueFileName = customUrl || `${randomUUID()}-${fileName}`;

    const filePath = join(this.tmpDir, uniqueFileName);

    await fs.writeFile(filePath, body);

    this.logger.log(`File uploaded: ${filePath}`);

    return {
      url: uniqueFileName,
    };
  }

  async delete(url: string): Promise<void> {
    const filePath = join(this.tmpDir, url);

    try {
      await fs.access(filePath);
    } catch {
      this.logger.debug(`File not found: ${filePath}`);
      return;
    }

    await fs.unlink(filePath);
  }
}
