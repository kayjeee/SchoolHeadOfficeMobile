const colorPattern = /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i;

/** Accept the school theme formats returned by Rails and the web client. */
export function schoolPrimaryColor(theme: unknown, fallback: string): string {
  let value = theme;
  if (typeof value === 'string') {
    const text = value.trim();
    if (colorPattern.test(text)) return text;
    try {
      value = JSON.parse(text.replace(/=>/g, ':'));
    } catch {
      return fallback;
    }
  }
  if (value && typeof value === 'object') {
    const color = (value as Record<string, unknown>).value;
    if (typeof color === 'string' && colorPattern.test(color.trim())) return color.trim();
  }
  return fallback;
}
