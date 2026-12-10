/** Allow only same-app relative paths (no protocol-relative or absolute URLs). */
export function sanitizeReturnUrl(raw: unknown, fallback = '/events'): string {
  if (typeof raw !== 'string') return fallback;
  const value = raw.trim();
  if (!value.startsWith('/') || value.startsWith('//')) return fallback;
  if (value.includes('://')) return fallback;
  if (/[\s\\]/.test(value)) return fallback;
  return value;
}
