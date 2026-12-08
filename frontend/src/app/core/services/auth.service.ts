import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthUser, LoginResponse, Role } from '../models/user';

const KEY = 'medicare.session';

interface Session extends AuthUser { token: string; expiresAt: number; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private session = signal<Session | null>(this.restore());

  readonly user = () => this.session();

  private restore(): Session | null {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Session | null;
      return s && s.expiresAt > Date.now() ? s : null;
    } catch { return null; }
  }

  get token(): string | null { return this.isLoggedIn() ? this.session()!.token : null; }
  isLoggedIn(): boolean { const s = this.session(); return !!s && s.expiresAt > Date.now(); }
  hasRole(...roles: Role[]): boolean { const s = this.session(); return !!s && roles.includes(s.role); }
  homeRoute(): string { return this.hasRole('ADMIN') ? '/dashboard' : '/appointments'; }

  login(email: string, password: string) {
    return this.http.post<LoginResponse>('/api/auth/login', { email, password }).pipe(tap(r => {
      const s: Session = { token: r.token, email: r.email, fullName: r.fullName, role: r.role, expiresAt: Date.now() + r.expiresInMs };
      sessionStorage.setItem(KEY, JSON.stringify(s));
      this.session.set(s);
    }));
  }

  logout(): void {
    sessionStorage.removeItem(KEY);
    this.session.set(null);
    this.router.navigate(['/login']);
  }
}
