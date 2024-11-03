import { Logger } from '@nestjs/common';

import { CsvWritable } from './csv-writable';

interface TestData {
  id: number;
  name: string;
}

describe('CsvWritable', () => {
  let csvWritable: CsvWritable<TestData, void>;
  let mockExecute: () => Promise<void>;
  const mockLoggerError = vi
    .spyOn(Logger.prototype, 'error')
    .mockImplementation(() => {});
  const mockLoggerLog = vi
    .spyOn(Logger.prototype, 'log')
    .mockImplementation(() => {});

  beforeEach(() => {
    mockExecute = vi.fn().mockResolvedValue(undefined);
    csvWritable = new CsvWritable(mockExecute);
  });

  it('should process a valid chunk successfully', async () => {
    const chunk = JSON.stringify({
      success: true,
      data: { id: 1, name: 'Test' },
    });

    await new Promise((resolve) => {
      csvWritable.write(chunk, (error) => {
        expect(error).toBeNull();
        expect(mockExecute).toHaveBeenCalledWith({ id: 1, name: 'Test' });
        resolve(null);
      });
    });
  });

  it('should handle an array of valid chunks', async () => {
    const chunks = JSON.stringify([
      { success: true, data: { id: 1, name: 'Test 1' } },
      { success: true, data: { id: 2, name: 'Test 2' } },
    ]);

    await new Promise((resolve) => {
      csvWritable.write(chunks, (error) => {
        expect(error).toBeNull();
        expect(mockExecute).toHaveBeenCalledTimes(2);
        expect(mockExecute).toHaveBeenCalledWith({ id: 1, name: 'Test 1' });
        expect(mockExecute).toHaveBeenCalledWith({ id: 2, name: 'Test 2' });
        resolve(null);
      });
    });
  });

  it('should handle an invalid chunk and log an error', async () => {
    const chunk = JSON.stringify({
      success: false,
      data: null,
      error: 'Test error',
    });

    await new Promise((resolve) => {
      csvWritable.write(chunk, (error) => {
        expect(error).toBeInstanceOf(Error);
        expect(error?.message).toBe('Test error');
        expect(mockLoggerLog).toHaveBeenCalledWith('Chuck marked as error');
        expect(mockLoggerLog).toHaveBeenCalledWith('Test error');
        expect(mockExecute).not.toHaveBeenCalled();
        resolve(null);
      });
    });
  });

  it('should return an error if chunk data is missing or invalid', async () => {
    const chunk = JSON.stringify({
      success: true,
      data: null,
    });

    const loggerErrorSpy = vi.spyOn(Logger.prototype, 'error');

    await new Promise((resolve) => {
      csvWritable.write(chunk, (error) => {
        expect(error).toBeInstanceOf(Error);
        expect(error?.message).toBe('Chunk data is invalid');
        expect(loggerErrorSpy).toHaveBeenCalledWith('Chunk data is invalid');
        expect(mockExecute).not.toHaveBeenCalled();
        resolve(null);
      });
    });
  });
});
