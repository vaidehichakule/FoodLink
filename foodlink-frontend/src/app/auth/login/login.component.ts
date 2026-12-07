import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-vh-100 d-flex flex-column justify-content-center align-items-center p-3"
         style="background: linear-gradient(135deg, #f0fdf4 0%, #e2e8f0 100%);">
      
      <!-- Brand Logo Header -->
      <div class="text-center mb-4">
        <a routerLink="/" class="text-decoration-none d-inline-flex align-items-center gap-2">
          <div class="rounded-circle bg-success text-white d-flex align-items-center justify-content-center shadow-sm"
               style="width: 44px; height: 44px; background: linear-gradient(135deg, #10b981, #059669);">
            <i class="bi bi-heart-fill fs-4"></i>
          </div>
          <span class="fs-2 fw-bold text-dark" style="font-family: var(--font-heading);">Food<span class="text-success">Link</span></span>
        </a>
        <p class="text-muted mt-1">Surplus Food Redistribution Network</p>
      </div>

      <div class="card border-0 shadow-lg rounded-4 p-4 p-md-5" style="max-width: 480px; width: 100%; background: #ffffff;">
        <h3 class="fw-bold text-dark text-center mb-1">Welcome Back</h3>
        <p class="text-muted text-center mb-4">Sign in to your FoodLink account</p>

        <!-- Quick Demo Account Fillers -->
        <div class="p-3 mb-4 rounded-3 border bg-light">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="text-xs fw-bold text-uppercase text-muted"><i class="bi bi-lightning-charge-fill text-warning me-1"></i> Quick Demo Logins</span>
            <small class="text-muted text-xs">1-Click Test</small>
          </div>
          <div class="d-grid gap-2" style="grid-template-columns: 1fr 1fr; display: grid;">
            <button type="button" class="btn btn-sm btn-outline-success text-start" (click)="fillDemo('donor1@foodlink.org', 'Password@123')">
              <i class="bi bi-shop me-1"></i> <strong>Donor</strong>
            </button>
            <button type="button" class="btn btn-sm btn-outline-primary text-start" (click)="fillDemo('ngo1@foodlink.org', 'Password@123')">
              <i class="bi bi-building me-1"></i> <strong>NGO</strong>
            </button>
            <button type="button" class="btn btn-sm btn-outline-warning text-dark text-start" (click)="fillDemo('volunteer1@foodlink.org', 'Password@123')">
              <i class="bi bi-bicycle me-1"></i> <strong>Volunteer</strong>
            </button>
            <button type="button" class="btn btn-sm btn-outline-dark text-start" (click)="fillDemo('admin@foodlink.org', 'Password@123')">
              <i class="bi bi-shield-lock me-1"></i> <strong>Admin</strong>
            </button>
          </div>
        </div>

        <div *ngIf="errorMessage" class="alert alert-danger py-2 px-3 rounded-3 text-sm mb-3">
          <i class="bi bi-exclamation-triangle-fill me-1"></i> {{ errorMessage }}
        </div>

        <form (ngSubmit)="onSubmit()">
          <div class="mb-3">
            <label class="form-label">Email Address</label>
            <div class="input-group">
              <span class="input-group-text bg-white border-end-0"><i class="bi bi-envelope text-muted"></i></span>
              <input type="email" class="form-control border-start-0" [(ngModel)]="email" name="email" required placeholder="name@domain.com">
            </div>
          </div>

          <div class="mb-4">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <label class="form-label mb-0">Password</label>
              <a href="javascript:void(0)" (click)="showForgotInfo()" class="text-xs text-success text-decoration-none fw-semibold">Forgot?</a>
            </div>
            <div class="input-group">
              <span class="input-group-text bg-white border-end-0"><i class="bi bi-lock text-muted"></i></span>
              <input type="password" class="form-control border-start-0" [(ngModel)]="password" name="password" required placeholder="••••••••">
            </div>
          </div>

          <button type="submit" class="btn btn-foodlink w-100 py-3 fs-6" [disabled]="isLoading">
            <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
            Sign In to Dashboard
          </button>
        </form>

        <div class="text-center mt-4 pt-2 border-top">
          <span class="text-muted text-sm">Don't have an account?</span>
          <a routerLink="/register" class="text-success fw-bold text-decoration-none ms-1 text-sm">Register here</a>
        </div>
      </div>
      
      <!-- Back Home -->
      <a routerLink="/" class="text-muted mt-3 text-decoration-none text-sm">
        <i class="bi bi-arrow-left me-1"></i> Back to Homepage
      </a>
    </div>
  `
})
export class LoginComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  email = '';
  password = '';
  isLoading = false;
  errorMessage = '';

  fillDemo(e: string, p: string) {
    this.email = e;
    this.password = p;
    this.errorMessage = '';
  }

  showForgotInfo() {
    this.toastService.info('For testing, all demo account passwords are "Password@123". You can also create a new account.');
  }

  onSubmit() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Please enter both email and password.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.toastService.success(`Welcome back, ${res.fullName}!`);
        const returnUrl = this.route.snapshot.queryParams['returnUrl'];
        if (returnUrl) {
          this.router.navigateByUrl(returnUrl);
        } else {
          this.router.navigate([this.authService.getDashboardRouteForUser()]);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Invalid email or password. Please try again.';
      }
    });
  }
}
