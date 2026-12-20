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
        <span class="eyebrow">CITIZEN ACCOUNT</span>
        <h1>Create an account</h1>
        <p>Register as a citizen to enquire about properties.</p>
        <form (ngSubmit)="submit()">
          <label>Full name
            <input name="name" [(ngModel)]="name" maxlength="120" autocomplete="name" required>
          </label>
          <label>Email
            <input type="email" name="email" [(ngModel)]="email" maxlength="180" autocomplete="email" required>
          </label>
          <label>Phone <span class="muted">(optional)</span>
            <input type="tel" name="phone" [(ngModel)]="phone" maxlength="40" autocomplete="tel">
          </label>
          <label>Password <span class="muted">(at least 8 characters)</span>
            <input type="password" name="password" [(ngModel)]="password" minlength="8" maxlength="72" autocomplete="new-password" required>
          </label>
          <label>Confirm password
            <input type="password" name="confirmPassword" [(ngModel)]="confirmPassword" minlength="8" maxlength="72" autocomplete="new-password" required>
          </label>
          <p *ngIf="error" class="notice error">{{ error }}</p>
          <button class="button dark full" type="submit" [disabled]="busy">
            {{ busy ? 'Creating account…' : 'Create citizen account' }}
          </button>
        </form>
        <p class="auth-foot">Already registered? <a routerLink="/login">Sign in</a></p>
      </div>
    </section>
  `
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  name = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';
  busy = false;
  error = '';

  submit(): void {
    this.error = '';
    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }
    this.busy = true;
    this.auth.register({
      name: this.name.trim(),
      email: this.email.trim(),
      phone: this.phone.trim(),
      password: this.password,
      confirmPassword: this.confirmPassword
    }).subscribe({
      next: () => {
        this.busy = false;
        const requested = this.route.snapshot.queryParamMap.get('returnUrl');
        const safeReturnUrl = requested?.startsWith('/') && !requested.startsWith('//')
          ? requested
          : '/dashboard';
        this.router.navigateByUrl(safeReturnUrl);
      },
      error: error => {
        this.busy = false;
        this.error = apiErrorMessage(error, 'Registration failed. Please try again.');
      }
    });
  }
}
