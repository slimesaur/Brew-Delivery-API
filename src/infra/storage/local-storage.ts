import { UploadParams, Uploader } from '@/domain/application/storage/uploader';
import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, access, unlink } from 'node:fs/promises';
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
    try {
      await mkdir(this.tmpDir, { recursive: true });

      const uniqueFileName = customUrl || randomUUID().toString();
      const filePath = join(this.tmpDir, uniqueFileName);

      await writeFile(filePath, body);

      this.logger.log(`File uploaded: ${filePath}`);

      return {
        url: uniqueFileName,
      };
    } catch (error) {
      this.logger.error(`Error uploading file: ${fileName}`);
      this.logger.error(error);
      throw new Error('Error uploading file locally');
    }
  }

  async delete(url: string): Promise<void> {
    const filePath = join(this.tmpDir, url);

    try {
      await access(filePath);
      await unlink(filePath);
      this.logger.log(`File deleted: ${filePath}`);
    } catch (error) {
      if (error instanceof Error) {
        if ('code' in error && error.code === 'ENOENT') {
          this.logger.warn(`File not found: ${filePath}`);
        } else {
          this.logger.error(`Error deleting file: ${filePath}`);
          this.logger.error(error);
          throw new Error('Error deleting file');
        }
      } else {
        this.logger.error(`Unexpected error deleting file: ${filePath}`);
        this.logger.error(error);
        throw new Error('Unexpected error deleting file');
      }
    }
  }
}
