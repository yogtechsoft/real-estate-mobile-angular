import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, catchError, of, switchMap, tap, throwError } from 'rxjs';
import { API_BASE_URL } from './api';

export type AccountRole = 'CUSTOMER' | 'AGENT' | 'ADMIN';

export interface Account {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: AccountRole;
  enabled: boolean;
}

export interface Registration {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface PropertyInquiry {
  name: string;
  email: string;
  phone: string;
  message: string;
  propertyId: number;
}

export interface InquiryReceipt {
  id: number;
  status: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly base = API_BASE_URL;
  private readonly accountSubject = new BehaviorSubject<Account | null>(null);
  readonly account$ = this.accountSubject.asObservable();

  get account(): Account | null {
    return this.accountSubject.value;
  }

  restoreSession(): Observable<Account | null> {
    return this.http.get<Account>(`${this.base}/auth/me`, { withCredentials: true }).pipe(
      tap(account => this.accountSubject.next(account)),
      catchError(error => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.accountSubject.next(null);
          return of(null);
        }
        return throwError(() => error);
      })
    );
  }

  login(email: string, password: string): Observable<Account> {
    return this.postWithCsrf<Account>('/auth/login', { email, password }).pipe(
      tap(account => this.accountSubject.next(account))
    );
  }

  register(registration: Registration): Observable<Account> {
    return this.postWithCsrf<Account>('/auth/register', registration).pipe(
      switchMap(() => this.login(registration.email, registration.password))
    );
  }

  createInquiry(inquiry: PropertyInquiry): Observable<InquiryReceipt> {
    if (this.account?.role !== 'CUSTOMER') {
      return throwError(() => new Error('Sign in with a citizen account before sending an enquiry.'));
    }
    return this.postWithCsrf<InquiryReceipt>('/inquiries', inquiry);
  }

  logout(): Observable<void> {
    return this.postWithCsrf<void>('/auth/logout', {}).pipe(
      tap(() => this.accountSubject.next(null))
    );
  }

  private postWithCsrf<T>(path: string, body: unknown): Observable<T> {
    return this.http.get<{ token: string }>(`${this.base}/csrf`, { withCredentials: true }).pipe(
      switchMap(({ token }) => this.http.post<T>(`${this.base}${path}`, body, {
        withCredentials: true,
        headers: { 'X-CSRF-TOKEN': token }
      }))
    );
  }
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error;
    if (typeof body === 'string' && body.trim()) return body;
    if (typeof body === 'object' && body !== null) {
      const details = body as { error?: unknown; message?: unknown };
      if (typeof details.error === 'string' && details.error.trim()) return details.error;
      if (typeof details.message === 'string' && details.message.trim()) return details.message;
    }
    return fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
