export function hideToken(token?: string) {
  if (token) {
    return `${token.substring(0, 2)}...${token.substring(token.length - 2)}`;
  }

  return '';
}
