import { InvalidLineError } from '@/core/errors';
import { Logger } from '@nestjs/common';
import { Transform, TransformCallback } from 'stream';
import { ZodError, ZodObject, ZodRawShape } from 'zod';
import { fromZodError } from 'zod-validation-error';

export class CsvTransform extends Transform {
  private readonly logger = new Logger(CsvTransform.name);
  private lastLine: string = '';
  private dataList: Array<{
    _row: string;
    success: boolean;
    data: unknown | null;
    error?: unknown;
  }> = [];

  constructor(private schema: ZodObject<ZodRawShape>) {
    super({ objectMode: true });
  }

  async _transform(
    chunk: string,
    _encoding: BufferEncoding,
    done: TransformCallback,
  ) {
    try {
      const data = this.lastLine + chunk;
      const lines = data.split('\n');
      this.lastLine = lines.pop() || '';

      for (const line of lines) {
        this.processLine(line);
      }

      done();
    } catch (error) {
      this.logger.error('Erro ao processar chunk');
      this.logger.error(error);
      done(error as Error);
    }
  }

  _flush(done: TransformCallback) {
    if (this.lastLine) {
      this.processLine(this.lastLine);
    }

    this.pushToNextPipe();
    done();
  }

  private processLine(line: string): void {
    if (!line.trim()) return;

    const row = this.getRowArray(line);
    if (!this.isHeaderRow(row)) {
      const data = this.getData(row);
      if (data) {
        this.dataList.push(data);
      } else {
        this.logger.warn('Linha inválida encontrada:');
        this.logger.warn(line);
      }
    }
  }

  private pushToNextPipe() {
    this.dataList.forEach((data) => this.push(data));
    this.dataList = [];
  }

  private getRowArray(line: string): string[] {
    const parsedLine = line.replace(/"([^"]*)"/g, (_match, p1) =>
      p1.replace(/,/g, ' '),
    );
    return parsedLine.split(',');
  }

  private isHeaderRow(row: string[]): boolean {
    return row.every((key) => key.trim().startsWith('#'));
  }

  private getData(row: string[]): {
    _row: string;
    success: boolean;
    data: unknown | null;
    error?: unknown;
  } {
    try {
      const schemaKeys = Object.keys(this.schema.shape);
      const rowObject = schemaKeys.reduce(
        (obj, key, index) => {
          obj[key] = row[index] !== undefined ? row[index] : null;
          return obj;
        },
        {} as Record<string, any>,
      );

      const parsed = this.schema.parse(rowObject);

      return {
        _row: row.join(','),
        success: true,
        data: parsed,
      };
    } catch (error) {
      let parsedError = error;
      if (error instanceof ZodError) {
        parsedError = fromZodError(error);
        this.logger.log('Falha de validação');
        this.logger.log(parsedError);
      } else {
        this.logger.error('Erro ao processar linha:');
        this.logger.error(error);
      }
      return {
        _row: row.join(','),
        success: false,
        data: row,
        error: new InvalidLineError(row.join(','), parsedError),
      };
    }
  }
}
