export function base64Decode(key = ''): string {
  return Buffer.from(key, 'base64').toString();
}

export function base64Encode(key = ''): string {
  return Buffer.from(key).toString('base64');
}
