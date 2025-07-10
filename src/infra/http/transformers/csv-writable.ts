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
  private size = 0;

  constructor(private readonly execute: (data: T) => Promise<Either<L, R>>) {
    super({ objectMode: true });
  }

  _write(
    chunk: Chunk<T>,
    _encoding: BufferEncoding,
    callback: (error?: Error | null) => void,
  ): void {
    this.executeData(chunk)
      .then(() => callback(null))
      .catch((error) => callback(error));
  }

  private async executeData(chunk: Chunk<T>): Promise<null> {
    try {
      if (chunk.success && chunk.data) {
        const result = await this.execute(chunk.data as T);

        if (result.isLeft()) {
          this.logger.warn('Erro ao executar chunk:');
          this.logger.warn(result.value);
          this.emit('error', new InvalidLineError(chunk._row, result.value));
        }
      } else if (chunk.error) {
        this.logger.warn('Chunk marcado como erro:');
        this.logger.warn(chunk.error);
        this.emit(
          'error',
          chunk.error instanceof InvalidLineError
            ? chunk.error
            : new InvalidLineError(
                chunk._row,
                chunk.error || 'Erro desconhecido no chunk',
              ),
        );
      } else {
        const errorMessage = 'Dados inválidos no chunk';
        this.logger.warn(errorMessage);
        this.emit('error', new InvalidLineError(chunk._row, errorMessage));
      }
    } catch (error) {
      this.logger.warn('Erro ao executar chunk:');
      this.logger.warn(error);
      this.emit('error', new InvalidLineError(chunk._row, error));
    }

    return null;
  }
}
