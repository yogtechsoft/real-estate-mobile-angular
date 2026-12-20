import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard.component';
import { DetailComponent } from './pages/detail.component';
import { HomeComponent } from './pages/home.component';
import { InfoComponent } from './pages/info.component';
import { ListingsComponent } from './pages/listings.component';
import { LoginComponent } from './pages/login.component';
import { RegisterComponent } from './pages/register.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'properties', component: ListingsComponent },
  { path: 'properties/:id', component: DetailComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'about', component: InfoComponent, data: { title: 'About Us', body: 'Find a home that fits your life. Our property team helps you explore homes, apartments, plots and commercial spaces.' } },
  { path: 'contact', component: InfoComponent, data: { title: 'Contact Us', body: 'Contact the agency to discuss a property, arrange a viewing or request more information.' } },
  { path: '**', redirectTo: '' }
];
