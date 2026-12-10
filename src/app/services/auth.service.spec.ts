import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';

function makeToken(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

describe('AuthService session helpers', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('treats missing token as logged out', () => {
    expect(service.isLoggedIn()).toBe(false);
  });

  it('accepts a non-expired token', () => {
    const token = makeToken({
      sub: '1',
      email: 'a@b.com',
      type: 'USER',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    service.setToken(token);
    expect(service.isLoggedIn()).toBe(true);
    expect(service.getUserType()).toBe('USER');
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('access_token')).toBe(token);
  });

  it('clears expired tokens', () => {
    const token = makeToken({
      sub: '1',
      email: 'a@b.com',
      type: 'USER',
      exp: Math.floor(Date.now() / 1000) - 10,
    });
    localStorage.setItem('access_token', token);
    expect(service.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('access_token')).toBeNull();
  });
});
