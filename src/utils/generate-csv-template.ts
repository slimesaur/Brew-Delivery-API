import { z } from 'zod';

export function generateCsvTemplate(
  schema: z.ZodObject<z.ZodRawShape>,
): string {
  const shape = schema.shape;
  const headers = Object.keys(shape).map((key) => `#${key}`);

  return headers.join(',') + '\n';
}

export function generateCsvTemplateBuffer(
  schema: z.ZodObject<z.ZodRawShape>,
): Buffer {
  const csvContent = generateCsvTemplate(schema);
  return Buffer.from(csvContent, 'utf-8');
}
