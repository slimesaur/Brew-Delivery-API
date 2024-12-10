export function resolveValue<T, Y>(
  value: T | undefined | null,
  defaultValue: T | Y | undefined | null,
  parse?: (data: T) => Y,
): Y | null {
  if (value === null) return null as Y;

  const parsed = value ?? defaultValue;

  if (typeof parsed === 'undefined') return parsed as Y;

  if (parsed === null) return parsed;

  if (parse) return parse(parsed as T);

  return parsed as Y;
}
