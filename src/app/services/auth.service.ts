import { Injectable, signal } from '@angular/core';
import { HttpRequest } from '../core/http-request.service';
import { AuthEndpointsMapping } from '../core/endpoints/auth.endpoints';

type JwtPayload = {
  sub?: string;
  email?: string;
  type?: string;
  exp?: number;
};

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private static readonly TOKEN_KEY = 'access_token';
  private static readonly LEGACY_TOKEN_KEY = 'token';

  /** Reactive profile image for the currently logged-in user (zoneless-safe). */
  readonly profileImage = signal(this.resolveProfileImage());

  constructor(private http: HttpRequest) {}

  login(credentials: any) {
    return this.http.post(AuthEndpointsMapping.Login, credentials);
  }

  register(userData: any) {
    return this.http.post(AuthEndpointsMapping.Register, userData);
  }

  verifyEmail(token: string) {
    return this.http.post<any>(AuthEndpointsMapping.VerifyEmail, { token });
  }

  resendVerification(email: string) {
    return this.http.post<any>(AuthEndpointsMapping.ResendVerification, { email });
  }

  forgotPassword(email: string) {
    return this.http.post<any>(AuthEndpointsMapping.ForgotPassword, { email });
  }

  resetPassword(data: { token: string; newPassword: string }) {
    return this.http.post<any>(AuthEndpointsMapping.ResetPassword, data);
  }

  isLoggedIn(): boolean {
    return !!this.getValidToken();
  }

  setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(AuthService.TOKEN_KEY, token);
      localStorage.removeItem(AuthService.LEGACY_TOKEN_KEY);
      // Drop the legacy shared key so a previous account's photo is never reused.
      localStorage.removeItem('profileImage');
      this.profileImage.set(this.resolveProfileImage());
    }
  }

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AuthService.TOKEN_KEY);
      localStorage.removeItem(AuthService.LEGACY_TOKEN_KEY);
      localStorage.removeItem('profileImage');
      this.profileImage.set(this.defaultAvatar('User'));
    }
  }

  getToken(): string | null {
    return this.getValidToken();
  }

  getUserId(): string | null {
    return this.getPayload()?.sub ?? null;
  }

  getUserEmail(): string | null {
    return this.getPayload()?.email ?? null;
  }

  getUserType(): string | null {
    return this.getPayload()?.type ?? null;
  }

  getProfileImage(): string {
    return this.profileImage();
  }

  setProfileImage(url: string | null | undefined) {
    if (typeof window === 'undefined') return;

    const userId = this.getUserId();
    localStorage.removeItem('profileImage');

    if (!userId) {
      this.profileImage.set(this.defaultAvatar(this.getUserEmail() || 'User'));
      return;
    }

    const key = this.profileImageKey(userId);
    if (url) {
      localStorage.setItem(key, url);
      this.profileImage.set(url);
    } else {
      localStorage.removeItem(key);
      this.profileImage.set(this.defaultAvatar(this.getUserEmail() || 'User'));
    }
  }

  changePassword(data: any) {
    return this.http.post(AuthEndpointsMapping.ChangePassword, data);
  }

  getMe() {
    return this.http.get<any>(AuthEndpointsMapping.GetMe);
  }

  updateProfile(data: any) {
    return this.http.post<any>(AuthEndpointsMapping.UpdateProfile, data);
  }

  /** Decode JWT payload without verifying signature (client-side session helper). */
  decodePayload(token: string | null | undefined): JwtPayload | null {
    if (!token) return null;
    try {
      const parts = token.split('.');
      if (parts.length < 2) return null;
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = typeof atob === 'function' ? atob(base64) : '';
      if (!json) return null;
      return JSON.parse(json) as JwtPayload;
    } catch {
      return null;
    }
  }

  isTokenExpired(token: string | null | undefined): boolean {
    const payload = this.decodePayload(token);
    if (!payload?.exp) return true;
    const nowSeconds = Math.floor(Date.now() / 1000);
    return payload.exp <= nowSeconds;
  }

  private getValidToken(): string | null {
    if (typeof window === 'undefined') return null;
    const token =
      localStorage.getItem(AuthService.TOKEN_KEY) ||
      localStorage.getItem(AuthService.LEGACY_TOKEN_KEY);
    if (!token) return null;
    if (this.isTokenExpired(token)) {
      this.logout();
      return null;
    }
    return token;
  }

  private getPayload(): JwtPayload | null {
    return this.decodePayload(this.getValidToken());
  }

  private profileImageKey(userId: string) {
    return `profileImage:${userId}`;
  }

  private defaultAvatar(name: string) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=10b981&color=fff`;
  }

  private resolveProfileImage(): string {
    if (typeof window === 'undefined') {
      return this.defaultAvatar('User');
    }

    const email = this.getUserEmail() || 'User';
    const userId = this.getUserId();
    if (!userId) {
      return this.defaultAvatar(email);
    }

    return localStorage.getItem(this.profileImageKey(userId)) || this.defaultAvatar(email);
  }
}
