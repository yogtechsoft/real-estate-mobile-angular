import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, apiErrorMessage } from '../services/auth.service';

@Component({
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  template: `
    <section class="auth-section">
      <div class="auth-card">
        <span class="eyebrow">CITIZEN · BROKER · ADMIN</span>
        <h1>Sign in</h1>
        <p>Use your agency account. Your role will open the matching dashboard.</p>
        <form (ngSubmit)="submit()">
          <label>Email
            <input type="email" name="email" [(ngModel)]="email" autocomplete="username" required>
          </label>
          <label>Password
            <input type="password" name="password" [(ngModel)]="password" autocomplete="current-password" required>
          </label>
          <p *ngIf="error" class="notice error">{{ error }}</p>
          <button class="button dark full" type="submit" [disabled]="busy">
            {{ busy ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>
        <p class="auth-foot">Citizen new here? <a routerLink="/register">Create an account</a></p>
        <p class="muted">Broker and admin accounts are created by an administrator; they cannot self-register.</p>
      </div>
    </section>
  `
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  email = '';
  password = '';
  busy = false;
  error = '';

  submit(): void {
    this.error = '';
    this.busy = true;
    this.auth.login(this.email.trim(), this.password).subscribe({
      next: account => {
        this.busy = false;
        const requested = this.route.snapshot.queryParamMap.get('returnUrl');
        const safeReturnUrl = requested?.startsWith('/') && !requested.startsWith('//')
          ? requested
          : '/dashboard';
        this.router.navigateByUrl(account.role === 'CUSTOMER' ? safeReturnUrl : '/dashboard');
      },
      error: error => {
        this.busy = false;
        this.error = apiErrorMessage(error, 'Sign in failed. Please try again.');
      }
    });
  }
}
