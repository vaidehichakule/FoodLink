import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { RequestService } from '../../services/request.service';
import { PickupService } from '../../services/pickup.service';
import { AuthService } from '../../services/auth.service';
import { RecommendationService } from '../../services/recommendation.service';
import { PickupTaskDto } from '../../models/pickup.model';
import { RecommendationDto } from '../../models/recommendation.model';

@Component({
  selector: 'app-ngo-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'NGO Food Bank Dashboard'" 
          [pageSubtitle]="'Coordinate meal requests and verify food deliveries'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Pending Verification Notice if not verified -->
          <div *ngIf="user && !user.verified" class="alert alert-warning border-warning d-flex align-items-center gap-3 p-3 mb-4 rounded-3 shadow-sm">
            <i class="bi bi-shield-exclamation fs-3 text-warning"></i>
            <div>
              <strong class="d-block">Account Verification Under Review</strong>
              <small>Your NGO registration is currently being reviewed by the platform administrator. You can browse food, but some features will be restricted until verified.</small>
            </div>
          </div>

          <!-- Browse & AI Callout Banner -->
          <div class="glass-panel p-4 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3"
               style="background: linear-gradient(135deg, rgba(239, 246, 255, 0.95) 0%, rgba(240, 253, 244, 0.95) 100%); border-left: 5px solid #10b981;">
            <div>
              <div class="d-flex align-items-center gap-2 mb-1">
                <span class="badge bg-warning text-dark text-xs"><i class="bi bi-stars me-1"></i> AI POWERED</span>
                <h4 class="fw-bold m-0 text-dark">Intelligent Food Rescue Matches Available</h4>
              </div>
              <p class="text-muted m-0">Our AI analyzed available surplus food in your area and identified urgent matches for your distribution capacity.</p>
            </div>
            <div class="d-flex gap-2">
              <a routerLink="/ngo/recommendations" class="btn btn-foodlink py-2 px-3 shadow-sm">
                <i class="bi bi-stars me-1"></i> AI Smart Recommendations
              </a>
              <a routerLink="/ngo/browse" class="btn btn-outline-secondary py-2 px-3">
                <i class="bi bi-search me-1"></i> Browse All Food
              </a>
            </div>
          </div>

          <!-- Top AI Recommendations Quick Cards (if available) -->
          <div *ngIf="topRecommendations.length > 0" class="mb-4">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold m-0 text-dark">
                <i class="bi bi-fire text-danger me-1"></i> Top Priority Surplus Rescue Matches
              </h6>
              <a routerLink="/ngo/recommendations" class="text-xs text-success fw-bold text-decoration-none">
                View All Recommendations ({{ allRecsCount }}) <i class="bi bi-arrow-right"></i>
              </a>
            </div>

            <div class="row g-3">
              <div *ngFor="let rec of topRecommendations" class="col-md-6 col-lg-4">
                <div class="glass-card p-3 border h-100 d-flex flex-column justify-content-between"
                     [ngClass]="rec.compatibilityScore >= 90 ? 'border-success' : 'border-light'">
                  <div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <span class="badge bg-success bg-opacity-10 text-success fw-bold">
                        {{ rec.compatibilityScore }}% AI MATCH
                      </span>
                      <span *ngIf="rec.estimatedImpact.isUrgent" class="badge bg-danger text-white text-xs">
                        <i class="bi bi-hourglass-split"></i> {{ rec.estimatedImpact.hoursToExpiry }}h left
                      </span>
                    </div>

                    <h6 class="fw-bold text-dark mb-1">{{ rec.donation.foodName }}</h6>
                    <div class="text-xs text-muted mb-2">
                      <i class="bi bi-shop text-success me-1"></i>{{ rec.donation.donorOrganization }} &bull; {{ rec.donation.pickupCity }}
                    </div>

                    <div class="p-2 rounded-2 bg-light text-xs text-secondary mb-2">
                      <strong class="text-dark">{{ rec.donation.servingsCount }} servings</strong> ({{ rec.donation.quantity }} {{ rec.donation.quantityUnit }}) &bull; {{ rec.donation.category }}
                    </div>

                    <p class="text-xs text-muted m-0" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                      {{ rec.recommendationReason }}
                    </p>
                  </div>

                  <div class="pt-2 border-top mt-2 d-flex justify-content-between align-items-center">
                    <span class="text-xs text-success fw-semibold">Feeds {{ rec.estimatedImpact.mealsProvided }} people</span>
                    <a routerLink="/ngo/recommendations" class="btn btn-sm btn-outline-success py-1 px-2 text-xs">
                      Inspect & Request
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Stats Grid -->
          <div class="row g-3 mb-4">
            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Surplus Food</div>
                  <h3 class="fw-bold m-0 mt-1 text-success">{{ stats?.availableFood || 0 }}</h3>
                </div>
                <div class="stat-icon bg-success bg-opacity-10 text-success">
                  <i class="bi bi-box2-heart"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Pending Requests</div>
                  <h3 class="fw-bold m-0 mt-1 text-warning">{{ stats?.pendingRequests || 0 }}</h3>
                </div>
                <div class="stat-icon bg-warning bg-opacity-10 text-warning">
                  <i class="bi bi-send"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Accepted</div>
                  <h3 class="fw-bold m-0 mt-1 text-info">{{ stats?.acceptedDonations || 0 }}</h3>
                </div>
                <div class="stat-icon bg-info bg-opacity-10 text-info">
                  <i class="bi bi-check2-circle"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">In Transit</div>
                  <h3 class="fw-bold m-0 mt-1 text-primary">{{ stats?.pendingPickups || 0 }}</h3>
                </div>
                <div class="stat-icon bg-primary bg-opacity-10 text-primary">
                  <i class="bi bi-truck"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Completed</div>
                  <h3 class="fw-bold m-0 mt-1 text-success">{{ stats?.completedDonations || 0 }}</h3>
                </div>
                <div class="stat-icon bg-success bg-opacity-10 text-success">
                  <i class="bi bi-trophy"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Total Received</div>
                  <h3 class="fw-bold m-0 mt-1 text-dark">{{ stats?.totalFoodReceived || 0 }} <span class="fs-6">kg</span></h3>
                </div>
                <div class="stat-icon bg-dark bg-opacity-10 text-dark">
                  <i class="bi bi-graph-up-arrow"></i>
                </div>
              </div>
            </div>
          </div>

          <!-- Active Inbound Deliveries -->
          <div class="glass-card p-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 class="fw-bold m-0 text-dark">Inbound Deliveries & Pending Confirmations</h5>
                <small class="text-muted">Confirm receipt when volunteer drops off food</small>
              </div>
              <a routerLink="/ngo/received" class="btn btn-sm btn-outline-secondary">View History</a>
            </div>

            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase text-xs text-muted">
                    <th>Food Item</th>
                    <th>Donor Organization</th>
                    <th>Quantity</th>
                    <th>Volunteer</th>
                    <th>Delivery Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let t of activeTasks">
                    <td>
                      <div class="fw-bold text-dark">{{ t.foodName }}</div>
                      <small class="text-muted">{{ t.pickupCity }}</small>
                    </td>
                    <td>
                      <strong>{{ t.donorOrganization }}</strong>
                      <div class="text-xs text-muted">{{ t.donorPhone }}</div>
                    </td>
                    <td class="fw-semibold">{{ t.quantity }} {{ t.quantityUnit }}</td>
                    <td>
                      <div *ngIf="t.volunteerName">
                        <i class="bi bi-person-check text-success me-1"></i> {{ t.volunteerName }}
                        <div class="text-xs text-muted">{{ t.volunteerVehicle }} ({{ t.volunteerPhone }})</div>
                      </div>
                      <span *ngIf="!t.volunteerName" class="badge bg-secondary">Awaiting Volunteer</span>
                    </td>
                    <td>
                      <span class="badge-status badge-{{ t.status }}">{{ t.status }}</span>
                    </td>
                    <td>
                      <a routerLink="/ngo/received" class="btn btn-sm btn-outline-primary">
                        Review & Confirm
                      </a>
                    </td>
                  </tr>
                  <tr *ngIf="activeTasks.length === 0">
                    <td colspan="6" class="text-center py-4 text-muted">
                      No active inbound food deliveries currently. Browse surplus food to request meals!
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NgoDashboardComponent implements OnInit {
  private requestService = inject(RequestService);
  private pickupService = inject(PickupService);
  private authService = inject(AuthService);
  private recommendationService = inject(RecommendationService);

  isSidebarOpen = false;
  user = this.authService.getCurrentUser();
  stats: any = null;
  activeTasks: PickupTaskDto[] = [];
  topRecommendations: RecommendationDto[] = [];
  allRecsCount = 0;

  ngOnInit() {
    this.requestService.getNgoStats().subscribe({
      next: (data) => this.stats = data,
      error: () => {}
    });

    this.pickupService.getNgoTasks().subscribe({
      next: (tasks) => {
        this.activeTasks = tasks.filter(t => t.status !== 'COMPLETED');
      },
      error: () => {}
    });

    this.recommendationService.getRecommendations().subscribe({
      next: (recs) => {
        this.allRecsCount = recs.length;
        this.topRecommendations = recs.slice(0, 3);
      },
      error: () => {}
    });
  }
}
