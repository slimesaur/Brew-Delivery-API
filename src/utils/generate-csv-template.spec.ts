import { z } from 'zod';

import {
  generateCsvTemplate,
  generateCsvTemplateBuffer,
} from './generate-csv-template';

describe('generateCsvTemplate', () => {
  it('should generate CSV headers with # prefix', () => {
    const schema = z.object({
      name: z.string(),
      age: z.number(),
      email: z.string().optional(),
    });

    const result = generateCsvTemplate(schema);

    expect(result).toBe('#name,#age,#email\n');
  });

  it('should handle complex schema with transforms', () => {
    const schema = z.object({
      id: z.string().optional(),
      price: z.coerce.number(),
      description: z
        .string()
        .optional()
        .nullable()
        .transform((value) => value || undefined),
    });

    const result = generateCsvTemplate(schema);

    expect(result).toBe('#id,#price,#description\n');
  });

  it('should generate buffer with correct content', () => {
    const schema = z.object({
      name: z.string(),
      value: z.number(),
    });

    const buffer = generateCsvTemplateBuffer(schema);
    const content = buffer.toString('utf-8');

    expect(content).toBe('#name,#value\n');
    expect(Buffer.isBuffer(buffer)).toBe(true);
  });
});
