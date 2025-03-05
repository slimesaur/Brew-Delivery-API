import { UploadParams, Uploader } from '@/domain/application/storage/uploader';
import {
  PutObjectCommand,
  DeleteObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { EnvService } from '../env/env.service';

@Injectable()
export class R2Storage implements Uploader {
  private client: S3Client;
  private bucketName: string;
  private readonly logger = new Logger(R2Storage.name);

  constructor(private envService: EnvService) {
    const accountId = this.envService.get('CLOUDFLARE_ACCOUNT_ID');
    const accessKeyId = this.envService.get('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.envService.get('AWS_SECRET_ACCESS_KEY');
    const bucketName = this.envService.get('AWS_BUCKET_NAME');

    if (!accountId) {
      throw new Error('CLOUDFLARE_ACCOUNT_ID is required');
    }
    if (!accessKeyId) {
      throw new Error('AWS_ACCESS_KEY_ID is required');
    }
    if (!secretAccessKey) {
      throw new Error('AWS_SECRET_ACCESS_KEY is required');
    }
    if (!bucketName) {
      throw new Error('AWS_BUCKET_NAME is required');
    }

    this.bucketName = bucketName;

    this.client = new S3Client({
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      region: 'auto',
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async upload({
    fileType,
    body,
    customUrl,
  }: UploadParams): Promise<{ url: string }> {
    const uniqueFileName = customUrl || randomUUID().toString();

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: uniqueFileName,
        ContentType: fileType,
        Body: body,
        ACL: 'public-read',
      }),
    );

    this.logger.log(`File uploaded: ${uniqueFileName}`);

    return {
      url: uniqueFileName,
    };
  }

  async delete(url: string): Promise<void> {
    try {
      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: url,
        }),
      );
    } catch (err) {
      this.logger.error(`Failed to delete file: ${url}`);
      this.logger.error(err);

      throw new Error('Error deleting file');
    }
  }
}
