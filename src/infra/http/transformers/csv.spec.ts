import { Right } from '@/core/either';
import { Logger } from '@nestjs/common';
import { PassThrough } from 'stream';
import { ZodObject, z } from 'zod';

import { CsvTransform } from './csv-transform';
import { CsvWritable } from './csv-writable';

describe('CSV Import', () => {
  const schema: ZodObject<any> = z.object({
    name: z.string(),
    age: z.string(),
    email: z.string().email(),
  });

  const mockExecute = vi.fn().mockResolvedValue(new Right(null));

  vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should process a valid CSV row', async () => {
    const csvData = '#name,#age,#email\nJohn Doe,30,john.doe@example.com\n';

    const csvTransform = new CsvTransform(schema);
    const csvWritable = new CsvWritable(mockExecute);

    const csvStream = new PassThrough();
    csvStream.pipe(csvTransform).pipe(csvWritable);

    csvStream.write(csvData);
    csvStream.end();

    await new Promise((resolve) => csvWritable.on('finish', resolve));

    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute).toHaveBeenCalledWith({
      name: 'John Doe',
      age: '30',
      email: 'john.doe@example.com',
    });
  });

  it('should process an invalid CSV row and return an error', async () => {
    const csvData = '#name,#age,#email\nJane Doe,25,invalid#mail.com\n';

    const csvTransform = new CsvTransform(schema);
    const csvWritable = new CsvWritable(mockExecute);

    const csvStream = new PassThrough();
    csvStream.pipe(csvTransform).pipe(csvWritable);

    const errorListener = vi.fn();
    csvWritable.on('error', errorListener);

    csvStream.write(csvData);
    csvStream.end();

    await new Promise((resolve) => {
      csvWritable.on('finish', () => {
        // Wait for async error emission
        setTimeout(resolve, 100);
      });
      setTimeout(() => resolve(null), 1000); // Fallback timeout
    });

    expect(mockExecute).not.toHaveBeenCalled();

    expect(errorListener).toHaveBeenCalledTimes(1);
    expect(errorListener.mock.calls[0][0]).toBeInstanceOf(Error);
  });

  it('should process only valid CSV rows and return an error for invalid rows', async () => {
    const csvData =
      `#name,#age,#email\n` +
      `Test Name,11,invalid-email\n` +
      `Invalid Row 3,33,also-invalid-email\n` +
      `John Doe,30,john.doe@example.com\n` +
      `Invalid Row,not-an-age,invalid-email\n` +
      `Jane Smith,40,jane.smith@example.com\n`;

    const csvTransform = new CsvTransform(schema);

    const csvWritable = new CsvWritable(mockExecute);

    const csvStream = new PassThrough();
    csvStream.pipe(csvTransform).pipe(csvWritable);

    const errorListener = vi.fn();
    csvWritable.on('error', errorListener);

    csvStream.write(csvData);
    csvStream.end();

    await new Promise((resolve) => {
      csvWritable.on('finish', () => {
        // Wait for async error emission
        setTimeout(resolve, 200);
      });
      setTimeout(() => resolve(null), 2000); // Fallback timeout
    });

    expect(mockExecute).toHaveBeenCalledTimes(2);
    expect(mockExecute).toHaveBeenCalledWith({
      name: 'John Doe',
      age: '30',
      email: 'john.doe@example.com',
    });
    expect(mockExecute).toHaveBeenCalledWith({
      name: 'Jane Smith',
      age: '40',
      email: 'jane.smith@example.com',
    });

    expect(errorListener).toHaveBeenCalledTimes(3);
  });
});
