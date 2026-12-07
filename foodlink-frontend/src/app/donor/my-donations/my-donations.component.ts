import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { DonationService } from '../../services/donation.service';
import { ToastService } from '../../services/toast.service';
import { DonationDto, DonationStatus, DonationCategory } from '../../models/donation.model';

@Component({
  selector: 'app-my-donations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'My Food Donations'" 
          [pageSubtitle]="'Manage, track, and inspect all your posted surplus listings'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Filters & Actions Header -->
          <div class="glass-card p-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div class="d-flex flex-wrap align-items-center gap-2 flex-grow-1">
              <!-- Search -->
              <div class="input-group" style="max-width: 280px;">
                <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
                <input type="text" class="form-control border-start-0" placeholder="Search by food name..." [(ngModel)]="searchTerm" (input)="applyFilters()">
              </div>

              <!-- Status Filter -->
              <select class="form-select" style="max-width: 190px;" [(ngModel)]="selectedStatus" (change)="applyFilters()">
                <option value="ALL">All Statuses</option>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="REQUESTED">REQUESTED</option>
                <option value="ACCEPTED">ACCEPTED</option>
                <option value="PICKUP_SCHEDULED">PICKUP SCHEDULED</option>
                <option value="PICKED_UP">PICKED UP</option>
                <option value="DELIVERED">DELIVERED</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="EXPIRED">EXPIRED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>

              <!-- Category Filter -->
              <select class="form-select" style="max-width: 190px;" [(ngModel)]="selectedCategory" (change)="applyFilters()">
                <option value="ALL">All Categories</option>
                <option value="COOKED_MEALS">Cooked Meals</option>
                <option value="RAW_INGREDIENTS">Raw Ingredients</option>
                <option value="PACKAGED_FOOD">Packaged Food</option>
                <option value="BAKERY">Bakery</option>
                <option value="FRUITS_VEGETABLES">Fruits & Veg</option>
              </select>
            </div>

            <a routerLink="/donor/create" class="btn btn-foodlink btn-sm px-3">
              <i class="bi bi-plus-lg me-1"></i> New Donation
            </a>
          </div>

          <!-- Donations Table -->
          <div class="glass-card p-4">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase text-xs text-muted">
                    <th>Food Item</th>
                    <th>Category</th>
                    <th>Diet Type</th>
                    <th>Quantity</th>
                    <th>Expiry Time</th>
                    <th>Current Status</th>
                    <th class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let d of filteredDonations">
                    <td>
                      <div class="d-flex align-items-center gap-3">
                        <img [src]="d.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&auto=format&fit=crop'"
                             class="rounded-3 border" style="width: 48px; height: 48px; object-fit: cover;">
                        <div>
                          <div class="fw-bold text-dark">{{ d.foodName }}</div>
                          <small class="text-muted"><i class="bi bi-geo-alt me-1"></i>{{ d.pickupCity }}</small>
                        </div>
                      </div>
                    </td>
                    <td><span class="badge bg-light text-dark border">{{ d.category }}</span></td>
                    <td>
                      <span class="badge" [ngClass]="d.foodType === 'VEGETARIAN' ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-dark'">
                        {{ d.foodType }}
                      </span>
                    </td>
                    <td class="fw-semibold">
                      {{ d.quantity }} {{ d.quantityUnit }}
                      <div class="text-muted text-xs">({{ d.servingsCount }} servings)</div>
                    </td>
                    <td class="text-sm">
                      <div [class.text-danger]="isExpired(d)">
                        <i class="bi bi-clock me-1"></i>{{ formatDateTime(d.expiryDateTime) }}
                      </div>
                      <small *ngIf="isExpired(d)" class="badge bg-danger text-white">Passed</small>
                    </td>
                    <td>
                      <span class="badge-status badge-{{ d.status }}">{{ d.status }}</span>
                    </td>
                    <td class="text-end">
                      <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" (click)="openDetail(d)" title="View Details">
                          <i class="bi bi-eye"></i>
                        </button>
                        <button *ngIf="d.status === 'AVAILABLE' || d.status === 'REQUESTED'" 
                                class="btn btn-outline-danger" (click)="confirmCancel(d)" title="Cancel Donation">
                          <i class="bi bi-slash-circle"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr *ngIf="filteredDonations.length === 0">
                    <td colspan="7" class="text-center py-5 text-muted">
                      <i class="bi bi-inbox fs-2 d-block mb-2 text-secondary"></i>
                      No donations match your current filters.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Details Modal -->
    <div class="modal-overlay" *ngIf="selectedDonation" (click)="selectedDonation = null">
      <div class="modal-dialog-box" (click)="$event.stopPropagation()">
        <div class="p-4 border-bottom d-flex justify-content-between align-items-center">
          <h5 class="m-0 fw-bold">Donation Details #{{ selectedDonation.id }}</h5>
          <button type="button" class="btn-close" (click)="selectedDonation = null"></button>
        </div>
        <div class="p-4">
          <div class="text-center mb-3">
            <img [src]="selectedDonation.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop'"
                 class="img-fluid rounded-3 border w-100 shadow-sm" style="max-height: 220px; object-fit: cover;">
          </div>
          
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h4 class="fw-bold m-0">{{ selectedDonation.foodName }}</h4>
            <span class="badge-status badge-{{ selectedDonation.status }}">{{ selectedDonation.status }}</span>
          </div>

          <div class="row g-3 mb-3 text-sm">
            <div class="col-6">
              <span class="text-muted d-block">Quantity:</span>
              <strong>{{ selectedDonation.quantity }} {{ selectedDonation.quantityUnit }} ({{ selectedDonation.servingsCount }} people)</strong>
            </div>
            <div class="col-6">
              <span class="text-muted d-block">Dietary Type:</span>
              <strong>{{ selectedDonation.foodType }} &bull; {{ selectedDonation.foodCondition }}</strong>
            </div>
            <div class="col-6">
              <span class="text-muted d-block">Preparation Time:</span>
              <strong>{{ formatDateTime(selectedDonation.preparationDateTime) }}</strong>
            </div>
            <div class="col-6">
              <span class="text-muted d-block">Expiry / Best Before:</span>
              <strong>{{ formatDateTime(selectedDonation.expiryDateTime) }}</strong>
            </div>
            <div class="col-12">
              <span class="text-muted d-block">Pickup Address:</span>
              <strong>{{ selectedDonation.pickupAddress }}, {{ selectedDonation.pickupCity }}</strong>
            </div>
            <div class="col-12" *ngIf="selectedDonation.instructions">
              <span class="text-muted d-block">Special Instructions:</span>
              <p class="m-0 bg-light p-2 rounded border">{{ selectedDonation.instructions }}</p>
            </div>
            <div class="col-12" *ngIf="selectedDonation.acceptedNgoName">
              <span class="text-muted d-block">Accepted by NGO:</span>
              <span class="badge bg-primary text-white fs-6">{{ selectedDonation.acceptedNgoName }}</span>
            </div>
          </div>
        </div>
        <div class="p-3 bg-light border-top text-end">
          <button class="btn btn-secondary btn-sm" (click)="selectedDonation = null">Close</button>
        </div>
      </div>
    </div>
  `
})
export class MyDonationsComponent implements OnInit {
  private donationService = inject(DonationService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  donations: DonationDto[] = [];
  filteredDonations: DonationDto[] = [];

  searchTerm = '';
  selectedStatus = 'ALL';
  selectedCategory = 'ALL';
  selectedDonation: DonationDto | null = null;

  ngOnInit() {
    this.loadDonations();
  }

  loadDonations() {
    this.donationService.getMyDonations().subscribe({
      next: (data) => {
        this.donations = data;
        this.applyFilters();
      },
      error: () => {}
    });
  }

  applyFilters() {
    this.filteredDonations = this.donations.filter(d => {
      if (this.searchTerm && !d.foodName.toLowerCase().includes(this.searchTerm.toLowerCase())) {
        return false;
      }
      if (this.selectedStatus !== 'ALL' && d.status !== this.selectedStatus) {
        return false;
      }
      if (this.selectedCategory !== 'ALL' && d.category !== this.selectedCategory) {
        return false;
      }
      return true;
    });
  }

  openDetail(d: DonationDto) {
    this.selectedDonation = d;
  }

  confirmCancel(d: DonationDto) {
    if (confirm(`Are you sure you want to cancel '${d.foodName}'?`)) {
      this.donationService.cancelDonation(d.id).subscribe({
        next: () => {
          this.toastService.success(`Donation '${d.foodName}' cancelled.`);
          this.loadDonations();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Failed to cancel donation.');
        }
      });
    }
  }

  isExpired(d: DonationDto): boolean {
    return new Date(d.expiryDateTime) < new Date();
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
