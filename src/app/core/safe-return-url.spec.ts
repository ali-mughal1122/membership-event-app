import { describe, expect, it } from 'vitest';
import { sanitizeReturnUrl } from './safe-return-url';

describe('sanitizeReturnUrl', () => {
  it('allows relative app paths', () => {
    expect(sanitizeReturnUrl('/events')).toBe('/events');
    expect(sanitizeReturnUrl('/profile/support/1')).toBe('/profile/support/1');
  });

  it('rejects absolute and protocol-relative URLs', () => {
    expect(sanitizeReturnUrl('https://evil.com')).toBe('/events');
    expect(sanitizeReturnUrl('//evil.com')).toBe('/events');
    expect(sanitizeReturnUrl('http://localhost/login')).toBe('/events');
  });

  it('uses custom fallback', () => {
    expect(sanitizeReturnUrl(null, '/')).toBe('/');
  });
});
