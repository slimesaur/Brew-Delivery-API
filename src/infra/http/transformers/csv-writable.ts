import { Either } from '@/core/either';
import { InvalidLineError } from '@/core/errors';
import { Logger } from '@nestjs/common';
import { Writable } from 'stream';

interface Chunk<T> {
  success: boolean;
  _row: string;
  data: null | T;
  error?: unknown;
}

export class CsvWritable<T, L, R> extends Writable {
  private readonly logger = new Logger(CsvWritable.name);

  constructor(private readonly execute: (data: T) => Promise<Either<L, R>>) {
    super({ objectMode: true });
  }

  _write(
    chunk: any,
    _encoding: BufferEncoding,
    callback: (error?: Error | null) => void,
  ): void {
    let parsedData: Chunk<T>[] = [];

    try {
      parsedData = Array.isArray(chunk) ? chunk : [chunk];
    } catch (parseError) {
      this.logger.error('Erro ao realizar o parsing do chunk');
      this.logger.error(parseError);
      return callback(new Error('Falha ao interpretar chunk como JSON'));
    }

    this.logger.log('Chunk processado');
    this.logger.log(parsedData);

    this.executeData(parsedData)
      .then(() => callback(null))
      .catch((error) => callback(error));
  }

  private async executeData(data: Chunk<T>[]): Promise<null> {
    const errors: Error[] = [];

    for await (const chunk of data) {
      try {
        if (chunk.success && chunk.data) {
          const result = await this.execute(chunk.data as T);

          if (result.isLeft()) {
            this.logger.error('Erro ao executar chunk:');
            this.logger.error(result.value);
            errors.push(new InvalidLineError(chunk._row, result.value));
          }
        } else if (chunk.error) {
          this.logger.warn('Chunk marcado como erro:');
          this.logger.warn(chunk.error);
          errors.push(
            chunk.error instanceof InvalidLineError
              ? chunk.error
              : new InvalidLineError(
                  chunk._row,
                  chunk.error || 'Erro desconhecido no chunk',
                ),
          );
        } else {
          const errorMessage = 'Dados inválidos no chunk';
          this.logger.error(errorMessage);
          errors.push(new InvalidLineError(chunk._row, errorMessage));
        }
      } catch (error) {
        this.logger.error('Erro ao executar chunk:');
        this.logger.error(error);
        errors.push(new InvalidLineError(chunk._row, error));
      }
    }

    if (errors.length) {
      errors.forEach((error) => this.emit('error', error));
    }

    return null;
  }
}
