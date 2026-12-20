import { AsyncPipe, CurrencyPipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Property } from '../models/property';
import { AuthService, apiErrorMessage } from '../services/auth.service';
import { PropertyService } from '../services/property.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, FormsModule, NgIf, CurrencyPipe, RouterLink],
  template: `
    <section class="section detail" *ngIf="property as p">
      <a routerLink="/properties" class="text-link">← Back to properties</a>
      <div class="detail-image" [style.backgroundImage]="'url(' + (p.imageUrl || fallback) + ')'"></div>
      <div class="detail-layout">
        <div>
          <span class="eyebrow">{{ p.propertyType }} · {{ p.listingType }}</span>
          <h1>{{ p.title }}</h1>
          <p class="muted">⌖ {{ p.address || p.location }}</p>
          <h2>About this property</h2>
          <p class="description">{{ p.description }}</p>
          <h2>Property details</h2>
          <div class="detail-facts">
            <span><b>{{ p.bedrooms || 0 }}</b>Bedrooms</span>
            <span><b>{{ p.bathrooms || 0 }}</b>Bathrooms</span>
            <span><b>{{ p.areaSqft || '—' }}</b>Area (sqft)</span>
          </div>
          <h2 *ngIf="p.amenities">Amenities</h2>
          <p>{{ p.amenities }}</p>
        </div>
        <aside class="price-panel">
          <small>ASKING PRICE</small>
          <strong>{{ p.price | currency:'INR':'symbol':'1.0-0' }}</strong>
          <p>Interested in this property?</p>
          <ng-container *ngIf="auth.account$ | async as account; else signInCta">
            <button *ngIf="account.role === 'CUSTOMER'; else staffCta" type="button" class="button dark full" (click)="focusEnquiry()">Send an enquiry</button>
          </ng-container>
          <ng-template #signInCta>
            <a class="button dark full" [routerLink]="['/login']" [queryParams]="{ returnUrl: '/properties/' + p.id + '#property-enquiry' }">Sign in to enquire</a>
          </ng-template>
          <ng-template #staffCta>
            <p>Sign in with a citizen account to enquire.</p>
            <a class="button dark full" [routerLink]="['/login']" [queryParams]="{ returnUrl: '/properties/' + p.id + '#property-enquiry' }">Switch account</a>
          </ng-template>
        </aside>
      </div>
    </section>
    <section class="section enquiry-section" id="property-enquiry" *ngIf="property as p">
      <div class="enquiry-card">
        <span class="eyebrow">PROPERTY ENQUIRY</span>
        <h2>Ask us about this home</h2>
        <ng-container *ngIf="auth.account$ | async as account; else signIn">
          <form *ngIf="account.role === 'CUSTOMER'; else staffNotice" (ngSubmit)="submitInquiry()">
            <p>Enquiry is sent to the agency admin inbox. We will use your account contact details.</p>
            <label>Your message
              <textarea name="message" [(ngModel)]="message" maxlength="2000" rows="5" required></textarea>
            </label>
            <p *ngIf="success" class="notice">{{ success }}</p>
            <p *ngIf="error" class="notice error">{{ error }}</p>
            <button type="submit" class="button dark" [disabled]="busy">
              {{ busy ? 'Sending…' : 'Send enquiry to admin' }}
            </button>
          </form>
        </ng-container>
        <ng-template #signIn>
          <p>Sign in or create a citizen account to enquire about this property.</p>
          <a class="button dark" [routerLink]="['/login']" [queryParams]="{ returnUrl: '/properties/' + p.id + '#property-enquiry' }">Citizen sign in</a>
          <a class="text-link enquiry-register" [routerLink]="['/register']" [queryParams]="{ returnUrl: '/properties/' + p.id + '#property-enquiry' }">Create citizen account</a>
        </ng-template>
        <ng-template #staffNotice>
          <p>Only citizen accounts can submit a property enquiry. You are signed in as staff.</p>
        </ng-template>
      </div>
    </section>
    <section class="section" *ngIf="error">
      <h2>{{ error }}</h2>
      <a routerLink="/properties">Browse properties</a>
    </section>
  `
})
export class DetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(PropertyService);
  readonly auth = inject(AuthService);
  property?: Property;
  message = '';
  success = '';
  error = '';
  busy = false;
  fallback = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200';

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.detail(id).subscribe({
      next: property => {
        this.property = property;
        if (this.route.snapshot.fragment === 'property-enquiry') {
          setTimeout(() => this.focusEnquiry());
        }
      },
      error: () => this.error = 'Property not found or API unavailable.'
    });
  }

  submitInquiry(): void {
    const account = this.auth.account;
    if (!this.property || account?.role !== 'CUSTOMER') {
      this.error = 'Sign in with a citizen account before sending an enquiry.';
      return;
    }
    this.error = '';
    this.success = '';
    this.busy = true;
    this.auth.createInquiry({
      name: account.name,
      email: account.email,
      phone: account.phone || '',
      message: this.message.trim(),
      propertyId: this.property.id
    }).subscribe({
      next: receipt => {
        this.busy = false;
        this.message = '';
          this.success = `Enquiry #${receipt.id} sent to the admin inbox.`;
      },
      error: error => {
        this.busy = false;
        this.error = apiErrorMessage(error, 'Could not send your enquiry. Please try again.');
      }
    });
  }

  focusEnquiry(): void {
    document.getElementById('property-enquiry')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
