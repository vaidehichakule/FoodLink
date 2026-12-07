import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AdminService } from '../services/admin.service';
import { DonationService } from '../services/donation.service';
import { AuthService } from '../services/auth.service';
import { AdminDashboardStatsDto } from '../models/admin.model';
import { DonationDto } from '../models/donation.model';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-vh-100 d-flex flex-column bg-white">
      <!-- Navbar -->
      <nav class="navbar navbar-expand-lg bg-white sticky-top border-bottom py-3 px-4 px-md-5">
        <div class="container-fluid px-0">
          <a class="navbar-brand d-flex align-items-center gap-2 fw-bold fs-4 text-dark" routerLink="/">
            <div class="rounded-circle bg-success text-white d-flex align-items-center justify-content-center"
                 style="width: 40px; height: 40px; background: linear-gradient(135deg, #10b981, #059669);">
              <i class="bi bi-heart-fill fs-5"></i>
            </div>
            <span style="font-family: var(--font-heading); font-weight: 800; letter-spacing: -0.5px;">Food<span class="text-success">Link</span></span>
          </a>

          <div class="d-flex align-items-center gap-2 ms-auto">
            <ng-container *ngIf="isLoggedIn; else guestBtns">
              <button class="btn btn-foodlink btn-sm px-3" (click)="goToDashboard()">
                <i class="bi bi-speedometer2 me-1"></i> Dashboard
              </button>
            </ng-container>
            <ng-template #guestBtns>
              <a routerLink="/login" class="btn btn-outline-foodlink btn-sm px-3">
                <i class="bi bi-box-arrow-in-right me-1"></i> Login
              </a>
              <a routerLink="/register" class="btn btn-foodlink btn-sm px-3">
                <i class="bi bi-person-plus me-1"></i> Register
              </a>
            </ng-template>
          </div>
        </div>
      </nav>

      <!-- Hero Section -->
      <section class="py-5 position-relative overflow-hidden" 
               style="background: linear-gradient(180deg, #ecfdf5 0%, #ffffff 100%);">
        <div class="container py-5">
          <div class="row align-items-center gy-5">
            <div class="col-lg-7 text-center text-lg-start">
              <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill fw-semibold mb-3">
                🌱 Unified Surplus Food Redistribution Platform
              </span>
              <h1 class="display-3 fw-bolder text-dark mb-3" style="font-family: var(--font-heading); line-height: 1.15;">
                Reduce Food Waste. <br>
                <span style="background: linear-gradient(135deg, #10b981 0%, #047857 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">Feed Those in Need.</span>
              </h1>
              <p class="lead text-secondary mb-4 pe-lg-4" style="font-size: 1.25rem;">
                FoodLink connects surplus food donors with NGOs and volunteers to make food redistribution simple, transparent, and efficient.
              </p>

              <!-- Action Buttons -->
              <div class="d-flex flex-wrap gap-3 justify-content-center justify-content-lg-start mb-4">
                <a routerLink="/register" [queryParams]="{role: 'DONOR'}" class="btn btn-foodlink py-3 px-4 fs-6 shadow">
                  <i class="bi bi-box2-heart-fill"></i> Donate Food
                </a>
                <a routerLink="/register" [queryParams]="{role: 'NGO'}" class="btn btn-outline-foodlink py-3 px-4 fs-6">
                  <i class="bi bi-search"></i> Find Food (NGO)
                </a>
                <a routerLink="/register" [queryParams]="{role: 'VOLUNTEER'}" class="btn btn-dark py-3 px-4 fs-6 rounded-3">
                  <i class="bi bi-bicycle"></i> Become a Volunteer
                </a>
              </div>

              <div class="d-flex align-items-center justify-content-center justify-content-lg-start gap-4 text-muted pt-2 text-sm">
                <div><i class="bi bi-check-circle-fill text-success me-1"></i> 100% Free for Charities</div>
                <div><i class="bi bi-check-circle-fill text-success me-1"></i> Real-time Pickup Tracking</div>
                <div><i class="bi bi-check-circle-fill text-success me-1"></i> Verified NGOs</div>
              </div>
            </div>

            <!-- Hero Image Banner -->
            <div class="col-lg-5">
              <div class="position-relative">
                <div class="rounded-4 overflow-hidden shadow-lg border border-3 border-white">
                  <img src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&auto=format&fit=crop" 
                       alt="Sharing Food with Community" 
                       class="img-fluid w-100" 
                       style="object-fit: cover; height: 420px;">
                </div>
                <!-- Floating Metric Pill -->
                <div class="position-absolute bottom-0 start-0 translate-middle-y bg-white rounded-3 shadow p-3 ms-4 border d-flex align-items-center gap-3">
                  <div class="rounded-circle bg-warning bg-opacity-10 text-warning d-flex align-items-center justify-content-center"
                       style="width: 48px; height: 48px;">
                    <i class="bi bi-star-fill fs-4"></i>
                  </div>
                  <div>
                    <div class="fw-bold text-dark fs-5">{{ stats?.totalPeopleServed || 80 }}+ Meals</div>
                    <small class="text-muted">Directly delivered to families</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Platform Statistics Section -->
      <section class="py-5 bg-white border-top border-bottom">
        <div class="container py-2">
          <div class="row g-4 text-center">
            <div class="col-6 col-md-3">
              <div class="p-4 rounded-4 bg-light border">
                <h2 class="display-5 fw-bold text-success mb-1">{{ stats?.totalQuantityRedistributed || 40 }} <span class="fs-4">kg</span></h2>
                <p class="text-secondary fw-semibold m-0">Food Redistributed</p>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-4 rounded-4 bg-light border">
                <h2 class="display-5 fw-bold text-success mb-1">{{ stats?.totalPeopleServed || 80 }}+</h2>
                <p class="text-secondary fw-semibold m-0">People Fed</p>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-4 rounded-4 bg-light border">
                <h2 class="display-5 fw-bold text-success mb-1">{{ stats?.totalDonors || 3 }}</h2>
                <p class="text-secondary fw-semibold m-0">Active Food Donors</p>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-4 rounded-4 bg-light border">
                <h2 class="display-5 fw-bold text-success mb-1">{{ stats?.totalNgos || 3 }}</h2>
                <p class="text-secondary fw-semibold m-0">Partner NGOs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- How FoodLink Works Section -->
      <section class="py-5 bg-light">
        <div class="container py-5">
          <div class="text-center max-w-2xl mx-auto mb-5">
            <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill fw-semibold mb-2">
              Step-by-Step Workflow
            </span>
            <h2 class="display-6 fw-bold text-dark">How FoodLink Works</h2>
            <p class="text-secondary">A transparent and closed-loop process from commercial kitchens to dining plates.</p>
          </div>

          <div class="row g-4">
            <!-- Step 1 -->
            <div class="col-md-3">
              <div class="card h-100 border-0 shadow-sm rounded-4 p-4 text-center">
                <div class="rounded-circle bg-success bg-opacity-10 text-success mx-auto mb-3 d-flex align-items-center justify-content-center"
                     style="width: 64px; height: 64px;">
                  <i class="bi bi-box2-fill fs-3"></i>
                </div>
                <h5 class="fw-bold mb-2">1. Donor Posts Surplus</h5>
                <p class="text-secondary small m-0">Restaurants or caterers post fresh surplus meals, expiry times, and pickup address.</p>
              </div>
            </div>
            <!-- Step 2 -->
            <div class="col-md-3">
              <div class="card h-100 border-0 shadow-sm rounded-4 p-4 text-center">
                <div class="rounded-circle bg-primary bg-opacity-10 text-primary mx-auto mb-3 d-flex align-items-center justify-content-center"
                     style="width: 64px; height: 64px;">
                  <i class="bi bi-building fs-3"></i>
                </div>
                <h5 class="fw-bold mb-2">2. NGO Requests Food</h5>
                <p class="text-secondary small m-0">Verified NGOs browse local listings and submit meal requests based on community need.</p>
              </div>
            </div>
            <!-- Step 3 -->
            <div class="col-md-3">
              <div class="card h-100 border-0 shadow-sm rounded-4 p-4 text-center">
                <div class="rounded-circle bg-warning bg-opacity-10 text-warning mx-auto mb-3 d-flex align-items-center justify-content-center"
                     style="width: 64px; height: 64px;">
                  <i class="bi bi-truck fs-3"></i>
                </div>
                <h5 class="fw-bold mb-2">3. Volunteer Pickup</h5>
                <p class="text-secondary small m-0">Volunteers accept delivery tasks, collect sealed meals, and transport them to the NGO.</p>
              </div>
            </div>
            <!-- Step 4 -->
            <div class="col-md-3">
              <div class="card h-100 border-0 shadow-sm rounded-4 p-4 text-center">
                <div class="rounded-circle bg-danger bg-opacity-10 text-danger mx-auto mb-3 d-flex align-items-center justify-content-center"
                     style="width: 64px; height: 64px;">
                  <i class="bi bi-shield-check fs-3"></i>
                </div>
                <h5 class="fw-bold mb-2">4. Receipt Confirmed</h5>
                <p class="text-secondary small m-0">NGO verifies arrival and marks completion, updating impact metrics and history.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- The Problem vs How FoodLink Helps -->
      <section class="py-5 bg-white">
        <div class="container py-5">
          <div class="row align-items-center gy-5">
            <div class="col-lg-6">
              <div class="p-4 rounded-4 border bg-danger bg-opacity-10 border-danger border-opacity-25 mb-4">
                <h4 class="fw-bold text-danger mb-2"><i class="bi bi-exclamation-octagon-fill me-2"></i> The Food Waste Problem</h4>
                <p class="text-secondary m-0">
                  Every year, over <strong>1.3 billion tons</strong> of edible food ends up in landfills, generating harmful greenhouse gases, while millions go to sleep hungry. Commercial kitchens often struggle to coordinate timely charitable pickups before food expires.
                </p>
              </div>
              <div class="p-4 rounded-4 border bg-success bg-opacity-10 border-success border-opacity-25">
                <h4 class="fw-bold text-success mb-2"><i class="bi bi-lightbulb-fill me-2"></i> How FoodLink Helps</h4>
                <p class="text-secondary m-0">
                  FoodLink automates this entire coordination loop. Real-time availability listings, automated expiry timers, verified NGO networks, and crowd-sourced volunteer logistics bridge the gap within hours.
                </p>
              </div>
            </div>

            <div class="col-lg-6">
              <div class="ps-lg-4">
                <h3 class="fw-bold display-6 mb-4">Why Businesses and Communities Choose FoodLink</h3>
                <div class="d-flex gap-3 mb-3">
                  <div class="rounded-circle bg-success text-white p-2 d-flex align-items-center justify-content-center flex-shrink-0" style="width: 36px; height: 36px;">
                    <i class="bi bi-shield-fill-check"></i>
                  </div>
                  <div>
                    <h6 class="fw-bold mb-1">Strict Quality & Expiry Controls</h6>
                    <p class="text-muted small m-0">Intelligent background schedulers automatically remove listings as soon as expiry times pass.</p>
                  </div>
                </div>
                <div class="d-flex gap-3 mb-3">
                  <div class="rounded-circle bg-success text-white p-2 d-flex align-items-center justify-content-center flex-shrink-0" style="width: 36px; height: 36px;">
                    <i class="bi bi-diagram-3-fill"></i>
                  </div>
                  <div>
                    <h6 class="fw-bold mb-1">End-to-End Delivery Tracking</h6>
                    <p class="text-muted small m-0">Every handover step—assigned, on the way, collected, delivered—is tracked in real time.</p>
                  </div>
                </div>
                <div class="d-flex gap-3">
                  <div class="rounded-circle bg-success text-white p-2 d-flex align-items-center justify-content-center flex-shrink-0" style="width: 36px; height: 36px;">
                    <i class="bi bi-award-fill"></i>
                  </div>
                  <div>
                    <h6 class="fw-bold mb-1">Impact Analytics for Donors & Charities</h6>
                    <p class="text-muted small m-0">Automated metrics calculate total kilograms redirected from landfills and total community meals served.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Live Available Food Preview -->
      <section class="py-5 bg-light" *ngIf="availableDonations.length > 0">
        <div class="container py-4">
          <div class="d-flex justify-content-between align-items-end mb-4">
            <div>
              <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-1 rounded-pill fw-semibold mb-1">
                Live Surplus Listings
              </span>
              <h3 class="fw-bold m-0">Available Food Ready for Collection</h3>
            </div>
            <a routerLink="/register" [queryParams]="{role: 'NGO'}" class="btn btn-outline-foodlink btn-sm">
              View All in NGO Portal <i class="bi bi-arrow-right ms-1"></i>
            </a>
          </div>

          <div class="row g-4">
            <div *ngFor="let d of availableDonations.slice(0, 3)" class="col-md-4">
              <div class="glass-card h-100 overflow-hidden d-flex flex-column">
                <img [src]="d.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop'" 
                     alt="Food Item" 
                     class="w-100" 
                     style="height: 180px; object-fit: cover;">
                <div class="p-3 flex-grow-1 d-flex flex-column justify-content-between">
                  <div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <span class="badge bg-light text-dark border">{{ d.category }}</span>
                      <span class="badge-status badge-AVAILABLE">AVAILABLE</span>
                    </div>
                    <h5 class="fw-bold text-dark mb-1">{{ d.foodName }}</h5>
                    <p class="text-muted text-sm mb-2"><i class="bi bi-geo-alt text-danger me-1"></i>{{ d.pickupCity }} &bull; {{ d.donorOrganization }}</p>
                    <p class="text-secondary text-sm mb-3">{{ d.description | slice:0:90 }}...</p>
                  </div>
                  <div class="pt-2 border-top d-flex justify-content-between align-items-center">
                    <div>
                      <span class="fw-bold text-success fs-5">{{ d.quantity }}</span> 
                      <small class="text-muted">{{ d.quantityUnit }} ({{ d.servingsCount }} servings)</small>
                    </div>
                    <a routerLink="/login" class="btn btn-sm btn-outline-foodlink">Request</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Call to Action -->
      <section class="py-5 text-center text-white" style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);">
        <div class="container py-5">
          <h2 class="display-5 fw-bold text-white mb-3">Join The Food Redistribution Movement</h2>
          <p class="lead text-light mb-4 max-w-xl mx-auto" style="opacity: 0.9;">
            Whether you operate a restaurant with extra food, represent an NGO aiding the homeless, or want to volunteer with your vehicle, FoodLink makes helping seamless.
          </p>
          <div class="d-flex flex-wrap justify-content-center gap-3">
            <a routerLink="/register" class="btn btn-foodlink px-4 py-3 fs-6">
              Create an Account Now <i class="bi bi-arrow-right ms-2"></i>
            </a>
            <a routerLink="/login" class="btn btn-outline-light px-4 py-3 fs-6 rounded-3">
              Sign In to Your Dashboard
            </a>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="bg-white border-top py-4 text-center text-muted">
        <div class="container">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="fw-bold text-dark">
              🌱 FoodLink – Food Waste Redistribution Platform
            </div>
            <div class="text-sm">
              &copy; 2026 FoodLink. Reducing Waste &bull; Feeding Communities.
            </div>
          </div>
        </div>
      </footer>
    </div>
  `
})
export class LandingPageComponent implements OnInit {
  private adminService = inject(AdminService);
  private donationService = inject(DonationService);
  private authService = inject(AuthService);
  private router = inject(Router);

  stats: AdminDashboardStatsDto | null = null;
  availableDonations: DonationDto[] = [];
  isLoggedIn: boolean = false;

  ngOnInit() {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.adminService.getPublicStats().subscribe({
      next: (data) => this.stats = data,
      error: () => {}
    });

    this.donationService.getPublicAvailableDonations().subscribe({
      next: (donations) => this.availableDonations = donations,
      error: () => {}
    });
  }

  goToDashboard() {
    this.router.navigate([this.authService.getDashboardRouteForUser()]);
  }
}
