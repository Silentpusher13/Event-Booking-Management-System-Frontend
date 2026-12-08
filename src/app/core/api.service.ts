import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

/**
 * Single place that knows where the ASP.NET Core API lives. Using the current hostname keeps
 * the app working from localhost, 127.0.0.1 or another dev machine without a rebuild.
 */
export const API_PORT = 5019;

export function apiBase(): string {
  const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  return `${window.location.protocol}//${host}:${API_PORT}/api`;
}

export function assetBase(): string {
  const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  return `http://${host}:${API_PORT}`;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  readonly base = apiBase();
  readonly assets = assetBase();

  constructor(private http: HttpClient) {}

  get<T>(path: string, params?: Record<string, any>) {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') httpParams = httpParams.set(k, String(v));
      });
    }
    return this.http.get<T>(`${this.base}/${path}`, { params: httpParams });
  }

  post<T>(path: string, body: any = {}) {
    return this.http.post<T>(`${this.base}/${path}`, body);
  }

  put<T>(path: string, body: any = {}) {
    return this.http.put<T>(`${this.base}/${path}`, body);
  }

  patch<T>(path: string, body: any = {}) {
    return this.http.patch<T>(`${this.base}/${path}`, body);
  }

  delete<T>(path: string) {
    return this.http.delete<T>(`${this.base}/${path}`);
  }

  upload<T>(path: string, form: FormData) {
    return this.http.post<T>(`${this.base}/${path}`, form);
  }

  download(path: string) {
    return this.http.get(`${this.base}/${path}`, { responseType: 'blob' });
  }

  imageUrl(path?: string | null): string {
    if (!path) return '';
    return path.startsWith('http') ? path : `${this.assets}${path}`;
  }

  errorMessage(error: any): string {
    if (!error) return 'Something went wrong.';
    if (typeof error === 'string') return error;
    if (error.error?.error) return error.error.error;
    if (error.error?.message) return error.error.message;
    if (error.message) return error.message;
    return 'Something went wrong.';
  }
}
