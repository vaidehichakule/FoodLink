import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { DonationService } from '../../services/donation.service';
import { RequestService } from '../../services/request.service';
import { ToastService } from '../../services/toast.service';
import { DonationDto } from '../../models/donation.model';
import { RequestDto } from '../../models/request.model';

@Component({
  selector: 'app-donor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'Donor Dashboard'" 
          [pageSubtitle]="'Track your food donations and community impact'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Welcome & Action Banner -->
          <div class="glass-panel p-4 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <h4 class="fw-bold mb-1">Make Food Surplus Count Today</h4>
              <p class="text-muted m-0">Post meals from today's service to connect with local charities within minutes.</p>
            </div>
            <a routerLink="/donor/create" class="btn btn-foodlink py-2 px-4 shadow-sm">
              <i class="bi bi-plus-circle-fill"></i> New Food Donation
            </a>
          </div>

          <!-- KPI Stat Cards Grid -->
          <div class="row g-3 mb-4">
            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Total Donated</div>
                  <h3 class="fw-bold m-0 mt-1">{{ stats?.totalDonations || 0 }}</h3>
                </div>
                <div class="stat-icon bg-primary bg-opacity-10 text-primary">
                  <i class="bi bi-box-seam"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Active / Available</div>
                  <h3 class="fw-bold m-0 mt-1 text-success">{{ stats?.activeDonations || 0 }}</h3>
                </div>
                <div class="stat-icon bg-success bg-opacity-10 text-success">
                  <i class="bi bi-check-circle"></i>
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
                  <i class="bi bi-hourglass-split"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Accepted / Transit</div>
                  <h3 class="fw-bold m-0 mt-1 text-info">{{ stats?.acceptedDonations || 0 }}</h3>
                </div>
                <div class="stat-icon bg-info bg-opacity-10 text-info">
                  <i class="bi bi-truck"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Completed</div>
                  <h3 class="fw-bold m-0 mt-1 text-primary">{{ stats?.completedDonations || 0 }}</h3>
                </div>
                <div class="stat-icon bg-primary bg-opacity-10 text-primary">
                  <i class="bi bi-award"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-2">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Expired</div>
                  <h3 class="fw-bold m-0 mt-1 text-danger">{{ stats?.expiredDonations || 0 }}</h3>
                </div>
                <div class="stat-icon bg-danger bg-opacity-10 text-danger">
                  <i class="bi bi-clock-history"></i>
                </div>
              </div>
            </div>
          </div>

          <!-- Section: Pending NGO Requests -->
          <div class="glass-card p-4 mb-4" *ngIf="pendingRequests.length > 0">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 class="fw-bold m-0 text-dark">
                  <i class="bi bi-bell-fill text-warning me-2"></i> Pending NGO Requests Requiring Your Action
                </h5>
                <small class="text-muted">Review charity requests and schedule pickups</small>
              </div>
              <a routerLink="/donor/requests" class="btn btn-sm btn-outline-secondary">View All</a>
            </div>

            <div class="row g-3">
              <div *ngFor="let req of pendingRequests" class="col-lg-6">
                <div class="p-3 rounded-3 border bg-light d-flex flex-column justify-content-between h-100">
                  <div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <span class="badge bg-primary text-white">{{ req.foodCategory }}</span>
                      <span class="badge-status badge-PENDING">PENDING REVIEW</span>
                    </div>
                    <h6 class="fw-bold mb-1">{{ req.foodName }}</h6>
                    <p class="text-secondary text-sm mb-2">
                      <i class="bi bi-building me-1"></i> Requested by: <strong>{{ req.ngoName }}</strong>
                    </p>
                    <p class="text-muted text-xs mb-2">
                      <i class="bi bi-chat-quote-fill me-1"></i> "{{ req.message || 'We would like to collect this surplus food for our shelter.' }}"
                    </p>
                    <div class="text-sm fw-bold text-success mb-3">
                      Requested: {{ req.requestedQuantity }} {{ req.quantityUnit }} (Total Available: {{ req.totalQuantity }} {{ req.quantityUnit }})
                    </div>
                  </div>

                  <div class="d-flex gap-2">
                    <button class="btn btn-success btn-sm flex-grow-1" (click)="acceptRequest(req.id)">
                      <i class="bi bi-check-lg me-1"></i> Accept & Schedule Pickup
                    </button>
                    <button class="btn btn-outline-danger btn-sm" (click)="rejectRequest(req.id)">
                      <i class="bi bi-x-lg me-1"></i> Decline
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Section: Recent Donations -->
          <div class="glass-card p-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold m-0 text-dark">Your Recent Food Donations</h5>
              <a routerLink="/donor/donations" class="btn btn-sm btn-outline-secondary">Manage All</a>
            </div>

            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase text-xs text-muted">
                    <th>Food Item</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Servings</th>
                    <th>Best Before</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let d of donations.slice(0, 5)">
                    <td>
                      <div class="fw-bold text-dark">{{ d.foodName }}</div>
                      <small class="text-muted"><i class="bi bi-geo-alt me-1"></i>{{ d.pickupCity }}</small>
                    </td>
                    <td><span class="badge bg-light text-dark border">{{ d.category }}</span></td>
                    <td class="fw-semibold">{{ d.quantity }} {{ d.quantityUnit }}</td>
                    <td>{{ d.servingsCount }} people</td>
                    <td class="text-sm">{{ formatDateTime(d.expiryDateTime) }}</td>
                    <td>
                      <span class="badge-status badge-{{ d.status }}">{{ d.status }}</span>
                    </td>
                    <td>
                      <a routerLink="/donor/donations" class="btn btn-sm btn-outline-primary">Details</a>
                    </td>
                  </tr>
                  <tr *ngIf="donations.length === 0">
                    <td colspan="7" class="text-center py-4 text-muted">
                      No food donations created yet. Click "New Food Donation" to get started!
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
export class DonorDashboardComponent implements OnInit {
  private donationService = inject(DonationService);
  private requestService = inject(RequestService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  stats: any = null;
  donations: DonationDto[] = [];
  pendingRequests: RequestDto[] = [];

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.donationService.getDonorStats().subscribe({
      next: (data) => this.stats = data,
      error: () => {}
    });

    this.donationService.getMyDonations().subscribe({
      next: (list) => this.donations = list,
      error: () => {}
    });

    this.requestService.getDonorRequests().subscribe({
      next: (reqs) => {
        this.pendingRequests = reqs.filter(r => r.status === 'PENDING');
      },
      error: () => {}
    });
  }

  acceptRequest(id: number) {
    this.requestService.acceptRequest(id).subscribe({
      next: () => {
        this.toastService.success('Request accepted! Pickup task has been coordinated with volunteer network.');
        this.loadData();
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Could not accept request.');
      }
    });
  }

  rejectRequest(id: number) {
    this.requestService.rejectRequest(id).subscribe({
      next: () => {
        this.toastService.info('Request was rejected.');
        this.loadData();
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Could not reject request.');
      }
    });
  }

  formatDateTime(iso: string): string {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return iso;
    }
  }
}
