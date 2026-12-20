import { AsyncPipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService, apiErrorMessage } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, NgIf, RouterLink, RouterOutlet],
  template: `
    <header class="topbar">
      <a routerLink="/" class="brand"><span class="brand-mark">H</span><span>HOMESTEAD<small>REALTY</small></span></a>
      <nav><a routerLink="/properties">Properties</a><a routerLink="/about">About</a><a routerLink="/contact">Contact</a></nav>
      <div class="auth-nav" *ngIf="auth.account$ | async as account; else guestLinks">
        <a routerLink="/dashboard">{{ account.name }}</a>
        <button type="button" class="auth-link" (click)="logout()">Sign out</button>
      </div>
      <ng-template #guestLinks>
        <div class="auth-nav"><a routerLink="/login">Sign in</a><a routerLink="/register">Citizen register</a></div>
      </ng-template>
      <a class="nav-cta" routerLink="/properties">Explore homes</a>
    </header>
    <main>
      <p *ngIf="sessionError" class="notice error">{{ sessionError }}</p>
      <router-outlet />
    </main>
    <footer><b>HOMESTEAD REALTY</b><span>Find a place to call home.</span><small>© 2026 Real Estate Agency</small></footer>
    <nav class="mobile-nav">
      <a routerLink="/">⌂<small>Home</small></a>
      <a routerLink="/properties">⌕<small>Explore</small></a>
      <a routerLink="/about">♡<small>About</small></a>
      <a routerLink="/contact">☏<small>Contact</small></a>
      <a routerLink="/dashboard">♙<small>Account</small></a>
    </nav>
  `
})
export class AppComponent {
  readonly auth = inject(AuthService);
  sessionError = '';

  constructor() {
    this.auth.restoreSession().subscribe({
      error: error => {
        this.sessionError = apiErrorMessage(error, 'Could not verify the current login session.');
      }
    });
  }

  logout(): void {
    this.sessionError = '';
    this.auth.logout().subscribe({
      error: error => {
        this.sessionError = apiErrorMessage(error, 'Sign out failed. Please try again.');
      }
    });
  }
}
