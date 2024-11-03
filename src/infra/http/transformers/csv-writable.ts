import { Logger } from '@nestjs/common';
import { Writable } from 'stream';

interface Chunk<T> {
  success: boolean;
  data: null | T;
  error?: unknown;
}

export class CsvWritable<T, Y> extends Writable {
  private readonly logger = new Logger(CsvWritable.name);

  constructor(private readonly execute: (data: T) => Promise<Y>) {
    super();
  }

  _write(
    chunk: any,
    _encoding: BufferEncoding,
    callback: (error?: Error | null) => void,
  ): void {
    const data = JSON.parse(chunk.toString()) as Chunk<T> | Chunk<T>[];

    this.logger.log('chunk', data);

    const parsed: Chunk<T>[] = Array.isArray(data) ? data : [data];

    this.executeData(parsed)
      .then((error) => {
        callback(error);
      })
      .catch((error) => {
        this.logger.error(error);
        callback(error);
      });
  }

  private async executeData(data: Chunk<T>[]): Promise<Error | null> {
    try {
      for await (const chunk of data) {
        if (chunk.success && chunk.data) {
          await this.execute(chunk.data as T);
        } else if (chunk.error) {
          this.logger.log('Chuck marked as error');
          this.logger.log(chunk.error);
          if (typeof chunk.error === 'string') {
            throw new Error(chunk.error);
          }
          throw new Error('Unknown message');
        } else {
          this.logger.error('Chunk data is invalid');
          throw new Error('Chunk data is invalid');
        }
      }

      return null;
    } catch (error) {
      return error as Error;
    }
  }
}
