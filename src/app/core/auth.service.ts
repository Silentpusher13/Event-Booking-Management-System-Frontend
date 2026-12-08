import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { ApiService } from './api.service';

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: 'Customer' | 'Organizer' | 'Admin' | string;
  phone?: string | null;
  organizationName?: string | null;
}

export interface AuthResult {
  token: string;
  expiresAt: string;
  user: User;
}

const TOKEN_KEY = 'ebms_token';
const USER_KEY = 'ebms_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(this.readUser());

  constructor(private api: ApiService, private router: Router) {}

  private readUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }

  token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.token() && !!this.user();
  }

  hasRole(...roles: string[]): boolean {
    const role = this.user()?.role;
    return !!role && roles.some((r) => r.toLowerCase() === role.toLowerCase());
  }

  isOrganizer(): boolean {
    return this.hasRole('Organizer', 'Admin');
  }

  isAdmin(): boolean {
    return this.hasRole('Admin');
  }

  login(email: string, password: string) {
    return this.api.post<AuthResult>('auth/login', { email, password }).pipe(
      tap((result) => this.store(result))
    );
  }

  register(payload: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    phone?: string;
    role?: string;
    organizationName?: string;
  }) {
    return this.api.post<AuthResult>('auth/register', payload).pipe(
      tap((result) => this.store(result))
    );
  }

  refresh() {
    return this.api.get<User>('auth/me').pipe(
      tap((user) => {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.user.set(user);
      })
    );
  }

  logout() {
    const done = () => this.clear();
    this.api.post('auth/logout').subscribe({ next: done, error: done });
    return done;
  }

  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
    this.router.navigate(['/home']);
  }

  private store(result: AuthResult) {
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    this.user.set(result.user);
  }
}
