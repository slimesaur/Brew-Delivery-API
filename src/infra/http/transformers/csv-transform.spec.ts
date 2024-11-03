import { Logger } from '@nestjs/common';
import { ZodObject, z } from 'zod';

import { CsvTransform } from './csv-transform';

describe('CsvTransform', () => {
  let csvTransform: CsvTransform;
  let schema: ZodObject<any>;
  const mockLoggerError = vi
    .spyOn(Logger.prototype, 'error')
    .mockImplementation(() => {});
  const mockLoggerLog = vi
    .spyOn(Logger.prototype, 'log')
    .mockImplementation(() => {});

  beforeEach(() => {
    schema = z.object({
      name: z.string(),
      age: z.string(),
      email: z.string().email(),
    });

    csvTransform = new CsvTransform(schema);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should process a valid chunk correctly', async () => {
    const chunk =
      'John Doe,30,john.doe@example.com\nJane Doe,25,jane.doe@example.com\n';

    const result = new Promise((resolve) => {
      const parsed: Array<any> = [];

      csvTransform.on('data', (dataList) => {
        if (Array.isArray(dataList)) {
          parsed.push(...dataList);
        } else {
          parsed.push(dataList);
        }
      });

      csvTransform.on('end', () => {
        resolve(parsed);
      });
    });

    await csvTransform._transform(chunk, 'utf-8', () => {});

    await result;

    expect(result).toEqual([
      {
        success: true,
        data: {
          name: 'John Doe',
          age: '30',
          email: 'john.doe@example.com',
        },
      },
      {
        success: true,
        data: {
          name: 'Jane Doe',
          age: '25',
          email: 'jane.doe@example.com',
        },
      },
    ]);
  });

  it('should process a chunk with an invalid row', async () => {
    const chunk =
      'John Doe,30,invalid-email\nJane Doe,25,jane.doe@example.com\n';

    csvTransform.on('data', (dataList) => {
      expect(dataList).toEqual([
        {
          success: false,
          data: null,
          error: expect.any(Object), // Error should be an instance of fromZodError error
        },
        {
          success: true,
          data: { name: 'Jane Doe', age: '25', email: 'jane.doe@example.com' },
        },
      ]);
      expect(mockLoggerLog).toHaveBeenCalledWith('Validation failed');
    });

    await csvTransform._transform(chunk, 'utf-8', () => {});
  });

  it('should handle a chunk with a header row correctly', async () => {
    const chunk = '#name,#age,#email\nJohn Doe,30,john.doe@example.com\n';

    csvTransform.on('data', (dataList) => {
      expect(dataList).toEqual([
        {
          success: true,
          data: { name: 'John Doe', age: '30', email: 'john.doe@example.com' },
        },
      ]);
    });

    await csvTransform._transform(chunk, 'utf-8', () => {});
  });

  it('should handle errors during chunk processing', async () => {
    vi.spyOn(csvTransform as any, 'processLine').mockImplementation(() => {
      throw new Error('Erro de processamento');
    });

    const chunk = 'Invalid Data\n';

    await csvTransform._transform(chunk, 'utf-8', (err: unknown) => {
      expect(err).toBeDefined();
      expect(mockLoggerError).toHaveBeenCalledWith('Erro ao processar chunk');
      expect(mockLoggerError).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  it('should process a chunk split between multiple calls', async () => {
    const firstChunk = 'John Doe,30,joh';
    const secondChunk = 'n.doe@example.com\nJane Doe,25,jane.doe@example.com\n';

    csvTransform.on('data', (dataList) => {
      expect(dataList).toEqual([
        {
          success: true,
          data: { name: 'John Doe', age: '30', email: 'john.doe@example.com' },
        },
        {
          success: true,
          data: { name: 'Jane Doe', age: '25', email: 'jane.doe@example.com' },
        },
      ]);
      expect(dataList.length).toBe(2);
    });

    await csvTransform._transform(firstChunk, 'utf-8', () => {});
    await csvTransform._transform(secondChunk, 'utf-8', () => {});
  });
});
