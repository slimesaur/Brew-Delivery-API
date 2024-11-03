import { Logger } from '@nestjs/common';
import { Transform, TransformCallback } from 'stream';
import { ZodError, ZodObject, ZodRawShape } from 'zod';
import { fromZodError } from 'zod-validation-error';

export class CsvTransform extends Transform {
  private readonly logger = new Logger(CsvTransform.name);
  private lastLine: string = '';
  private dataList: Array<{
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

      this.pushToNextPipe();
      done();
    } catch (error) {
      this.logger.error('Erro ao processar chunk');
      this.logger.error(error);
      done(error as Error);
    }
  }

  private processLine(line: string): void {
    const row = this.getRowArray(line);

    if (!this.isHeaderRow(row)) {
      const data = this.getData(row);
      if (data) {
        this.dataList.push(data);
      }
    }
  }

  private pushToNextPipe() {
    this.push(this.dataList);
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
    success: boolean;
    data: unknown | null;
    error?: unknown;
  } {
    try {
      const schemaKeys = Object.keys(this.schema.shape);
      const rowObject = schemaKeys.reduce(
        (obj, key, index) => {
          obj[key] = row[index];
          return obj;
        },
        {} as Record<string, any>,
      );

      const parsed = this.schema.parse(rowObject);

      return {
        success: true,
        data: parsed,
      };
    } catch (error) {
      let parsedError = error;
      if (error instanceof ZodError) {
        parsedError = fromZodError(error);
        this.logger.log('Validation failed');
        this.logger.log(parsedError);
      } else {
        this.logger.error('Erro ao processar linha:');
        this.logger.error(error);
      }
      return {
        success: false,
        data: null,
        error: parsedError,
      };
    }
  }
}
