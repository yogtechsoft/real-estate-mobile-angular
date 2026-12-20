import { Component, inject, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Account, AuthService, apiErrorMessage } from '../services/auth.service';

@Component({
  standalone: true,
  imports: [NgIf, RouterLink],
  template: `
    <section class="page-hero">
      <span class="eyebrow">YOUR HOMESTEAD ACCOUNT</span>
      <h1>{{ account ? roleName(account.role) : 'Loading account…' }}</h1>
      <p *ngIf="account">Welcome, {{ account.name }}. Signed in as {{ account.email }}.</p>
    </section>
    <section class="section">
      <p *ngIf="error" class="notice error">{{ error }}</p>
      <div class="contact-card" *ngIf="account?.role === 'CUSTOMER'">
        <h2>Citizen account</h2>
        <p>You can now send enquiries from any property detail page.</p>
        <a class="button dark" routerLink="/properties">Browse properties</a>
      </div>
      <div class="contact-card" *ngIf="account?.role === 'AGENT'">
        <h2>Broker portal</h2>
        <p>Manage your assigned properties and enquiries in the agency portal.</p>
        <a class="button dark" href="http://localhost:8080/agent">Open broker portal</a>
      </div>
      <div class="contact-card" *ngIf="account?.role === 'ADMIN'">
        <h2>Administrator portal</h2>
        <p>Manage properties, brokers and enquiries in the agency portal.</p>
        <a class="button dark" href="http://localhost:8080/admin">Open admin portal</a>
      </div>
    </section>
  `
})
export class DashboardComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  account: Account | null = null;
  error = '';

  ngOnInit(): void {
    this.auth.restoreSession().subscribe({
      next: account => {
        if (!account) {
          this.router.navigate(['/login'], { queryParams: { returnUrl: '/dashboard' } });
          return;
        }
        this.account = account;
      },
      error: error => {
        this.error = apiErrorMessage(error, 'Could not verify the current session.');
      }
    });
  }

  roleName(role: Account['role']): string {
    if (role === 'CUSTOMER') return 'Citizen dashboard';
    if (role === 'AGENT') return 'Broker dashboard';
    return 'Admin dashboard';
  }
}
