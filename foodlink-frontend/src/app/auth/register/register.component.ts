import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { UserRole } from '../../models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-vh-100 d-flex flex-column justify-content-center align-items-center p-3 py-5"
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
        <p class="text-muted mt-1">Join the Food Redistribution Movement</p>
      </div>

      <div class="card border-0 shadow-lg rounded-4 p-4 p-md-5" style="max-width: 580px; width: 100%; background: #ffffff;">
        <h3 class="fw-bold text-dark text-center mb-1">Create an Account</h3>
        <p class="text-muted text-center mb-4">Select your role to get started</p>

        <!-- Role Selector Tabs -->
        <div class="row g-2 mb-4">
          <div class="col-4">
            <button type="button" 
                    class="btn w-100 py-3 d-flex flex-column align-items-center rounded-3 border transition"
                    [ngClass]="selectedRole === 'ROLE_DONOR' ? 'btn-success text-white border-success shadow-sm' : 'btn-light text-dark'"
                    (click)="selectedRole = 'ROLE_DONOR'">
              <i class="bi bi-shop fs-4 mb-1"></i>
              <span class="fw-bold text-xs">Donor</span>
            </button>
          </div>
          <div class="col-4">
            <button type="button" 
                    class="btn w-100 py-3 d-flex flex-column align-items-center rounded-3 border transition"
                    [ngClass]="selectedRole === 'ROLE_NGO' ? 'btn-primary text-white border-primary shadow-sm' : 'btn-light text-dark'"
                    (click)="selectedRole = 'ROLE_NGO'">
              <i class="bi bi-building fs-4 mb-1"></i>
              <span class="fw-bold text-xs">NGO / Charity</span>
            </button>
          </div>
          <div class="col-4">
            <button type="button" 
                    class="btn w-100 py-3 d-flex flex-column align-items-center rounded-3 border transition"
                    [ngClass]="selectedRole === 'ROLE_VOLUNTEER' ? 'btn-warning text-dark border-warning shadow-sm' : 'btn-light text-dark'"
                    (click)="selectedRole = 'ROLE_VOLUNTEER'">
              <i class="bi bi-bicycle fs-4 mb-1"></i>
              <span class="fw-bold text-xs">Volunteer</span>
            </button>
          </div>
        </div>

        <div *ngIf="errorMessage" class="alert alert-danger py-2 px-3 rounded-3 text-sm mb-3">
          <i class="bi bi-exclamation-triangle-fill me-1"></i> {{ errorMessage }}
        </div>

        <form (ngSubmit)="onSubmit()">
          <!-- Common Fields -->
          <div class="row g-3 mb-3">
            <div class="col-md-6">
              <label class="form-label">Full Name / Contact Person *</label>
              <input type="text" class="form-control" [(ngModel)]="fullName" name="fullName" required placeholder="John Doe">
            </div>
            <div class="col-md-6">
              <label class="form-label">Phone Number *</label>
              <input type="text" class="form-control" [(ngModel)]="phone" name="phone" required placeholder="+1 555-0199">
            </div>
          </div>

          <div class="mb-3">
            <label class="form-label">Email Address *</label>
            <input type="email" class="form-control" [(ngModel)]="email" name="email" required placeholder="contact@domain.com">
          </div>

          <div class="row g-3 mb-3">
            <div class="col-md-6">
              <label class="form-label">Password *</label>
              <input type="password" class="form-control" [(ngModel)]="password" name="password" required placeholder="••••••••">
            </div>
            <div class="col-md-6">
              <label class="form-label">City *</label>
              <input type="text" class="form-control" [(ngModel)]="city" name="city" required placeholder="e.g. Metropolis">
            </div>
          </div>

          <!-- DONOR SPECIFIC FIELDS -->
          <div *ngIf="selectedRole === 'ROLE_DONOR'" class="p-3 bg-light rounded-3 border mb-3">
            <h6 class="fw-bold text-success mb-2"><i class="bi bi-shop me-1"></i> Donor Information</h6>
            <div class="row g-2 mb-2">
              <div class="col-md-7">
                <label class="form-label">Business / Restaurant Name</label>
                <input type="text" class="form-control" [(ngModel)]="organizationName" name="organizationName" placeholder="e.g. Gourmet Palace">
              </div>
              <div class="col-md-5">
                <label class="form-label">Donor Type</label>
                <select class="form-select" [(ngModel)]="donorType" name="donorType">
                  <option value="RESTAURANT">Restaurant</option>
                  <option value="HOTEL">Hotel</option>
                  <option value="CATERER">Caterer</option>
                  <option value="EVENT_ORGANIZER">Event Organizer</option>
                  <option value="HOSTEL">Hostel</option>
                  <option value="INDIVIDUAL">Individual</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label class="form-label">Default Pickup Address</label>
              <input type="text" class="form-control" [(ngModel)]="address" name="address" placeholder="123 Culinary St">
            </div>
          </div>

          <!-- NGO SPECIFIC FIELDS -->
          <div *ngIf="selectedRole === 'ROLE_NGO'" class="p-3 bg-light rounded-3 border mb-3">
            <h6 class="fw-bold text-primary mb-2"><i class="bi bi-building me-1"></i> NGO Registration Details</h6>
            <div class="row g-2 mb-2">
              <div class="col-md-7">
                <label class="form-label">NGO / Food Bank Name *</label>
                <input type="text" class="form-control" [(ngModel)]="ngoName" name="ngoName" placeholder="Hope Community Kitchen">
              </div>
              <div class="col-md-5">
                <label class="form-label">Reg. Number *</label>
                <input type="text" class="form-control" [(ngModel)]="registrationNumber" name="registrationNumber" placeholder="REG-2024-XXXX">
              </div>
            </div>
            <div class="mb-2">
              <label class="form-label">Delivery Center Address *</label>
              <input type="text" class="form-control" [(ngModel)]="address" name="address" placeholder="Address where food will be delivered">
            </div>
            <div>
              <label class="form-label">Mission / Community Served</label>
              <textarea class="form-control" rows="2" [(ngModel)]="description" name="description" placeholder="Short description of your food distribution programs..."></textarea>
            </div>
          </div>

          <!-- VOLUNTEER SPECIFIC FIELDS -->
          <div *ngIf="selectedRole === 'ROLE_VOLUNTEER'" class="p-3 bg-light rounded-3 border mb-3">
            <h6 class="fw-bold text-warning text-dark mb-2"><i class="bi bi-bicycle me-1"></i> Volunteer Details</h6>
            <div>
              <label class="form-label">Vehicle Type for Transport</label>
              <select class="form-select" [(ngModel)]="vehicleType" name="vehicleType">
                <option value="BIKE">Two-Wheeler / Bike</option>
                <option value="CAR">Car / SUV</option>
                <option value="VAN">Van / Minivan</option>
                <option value="TRUCK">Small Truck</option>
                <option value="NONE">On Foot / Public Transit</option>
              </select>
            </div>
          </div>

          <button type="submit" class="btn btn-foodlink w-100 py-3 fs-6" [disabled]="isLoading">
            <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
            Register as {{ getRoleName(selectedRole) }}
          </button>
        </form>

        <div class="text-center mt-4 pt-2 border-top">
          <span class="text-muted text-sm">Already have an account?</span>
          <a routerLink="/login" class="text-success fw-bold text-decoration-none ms-1 text-sm">Sign in</a>
        </div>
      </div>

      <a routerLink="/" class="text-muted mt-3 text-decoration-none text-sm">
        <i class="bi bi-arrow-left me-1"></i> Back to Homepage
      </a>
    </div>
  `
})
export class RegisterComponent implements OnInit {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  selectedRole: UserRole = 'ROLE_DONOR';

  fullName = '';
  phone = '';
  email = '';
  password = '';
  city = '';

  // Donor
  organizationName = '';
  donorType = 'RESTAURANT';
  address = '';

  // NGO
  ngoName = '';
  registrationNumber = '';
  description = '';

  // Volunteer
  vehicleType = 'BIKE';

  isLoading = false;
  errorMessage = '';

  ngOnInit() {
    const roleParam = this.route.snapshot.queryParams['role'];
    if (roleParam === 'NGO') this.selectedRole = 'ROLE_NGO';
    else if (roleParam === 'VOLUNTEER') this.selectedRole = 'ROLE_VOLUNTEER';
    else if (roleParam === 'DONOR') this.selectedRole = 'ROLE_DONOR';
  }

  getRoleName(role: UserRole): string {
    switch (role) {
      case 'ROLE_DONOR': return 'Donor';
      case 'ROLE_NGO': return 'NGO';
      case 'ROLE_VOLUNTEER': return 'Volunteer';
      default: return 'User';
    }
  }

  onSubmit() {
    if (!this.fullName || !this.email || !this.password || !this.city) {
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    if (this.selectedRole === 'ROLE_NGO' && (!this.ngoName || !this.registrationNumber)) {
      this.errorMessage = 'NGO Name and Registration Number are required for NGO accounts.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const payload: any = {
      role: this.selectedRole,
      fullName: this.fullName,
      phone: this.phone,
      email: this.email,
      password: this.password,
      city: this.city,
      address: this.address,
      organizationName: this.organizationName,
      donorType: this.donorType,
      ngoName: this.ngoName,
      registrationNumber: this.registrationNumber,
      description: this.description,
      vehicleType: this.vehicleType
    };

    this.authService.register(payload).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.toastService.success(`Welcome to FoodLink, ${res.fullName}!`);
        this.router.navigate([this.authService.getDashboardRouteForUser()]);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Registration failed. Please check inputs and try again.';
      }
    });
  }
}
