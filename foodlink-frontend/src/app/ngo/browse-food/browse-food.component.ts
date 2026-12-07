import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { DonationService } from '../../services/donation.service';
import { RequestService } from '../../services/request.service';
import { ToastService } from '../../services/toast.service';
import { DonationDto } from '../../models/donation.model';

@Component({
  selector: 'app-browse-food',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'Browse Available Surplus Food'" 
          [pageSubtitle]="'Find and request fresh surplus food from registered commercial donors'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- AI Recommendation Promo Banner -->
          <div class="p-3 mb-4 rounded-3 border d-flex flex-wrap align-items-center justify-content-between gap-3 shadow-sm"
               style="background: linear-gradient(135deg, rgba(236, 253, 245, 0.95) 0%, rgba(255, 255, 255, 0.95) 100%); border-color: #a7f3d0 !important;">
            <div class="d-flex align-items-center gap-3">
              <div class="rounded-circle bg-success text-white d-flex align-items-center justify-content-center shadow-sm" style="width: 42px; height: 42px;">
                <i class="bi bi-stars fs-5"></i>
              </div>
              <div>
                <strong class="text-dark d-block">Looking for the best matching food for your NGO?</strong>
                <span class="text-muted text-xs">Our AI scoring engine calculates compatibility scores based on your capacity, urgency, and location.</span>
              </div>
            </div>
            <a routerLink="/ngo/recommendations" class="btn btn-sm btn-foodlink shadow-sm">
              <i class="bi bi-stars me-1"></i> Open AI Smart Recommendations
            </a>
          </div>

          <!-- Search & Filter Controls -->
          <div class="glass-card p-4 mb-4">
            <div class="row g-3">
              <div class="col-md-4">
                <label class="form-label">Search Food or Donor</label>
                <div class="input-group">
                  <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
                  <input type="text" class="form-control border-start-0" placeholder="e.g. Biryani, Bread, Downtown..." [(ngModel)]="searchKeyword" (input)="loadAvailableFood()">
                </div>
              </div>

              <div class="col-md-3">
                <label class="form-label">Category</label>
                <select class="form-select" [(ngModel)]="selectedCategory" (change)="loadAvailableFood()">
                  <option value="">All Categories</option>
                  <option value="COOKED_MEALS">Cooked Meals</option>
                  <option value="RAW_INGREDIENTS">Raw Ingredients</option>
                  <option value="PACKAGED_FOOD">Packaged Food</option>
                  <option value="BAKERY">Bakery</option>
                  <option value="FRUITS_VEGETABLES">Fruits & Vegetables</option>
                  <option value="DAIRY">Dairy</option>
                </select>
              </div>

              <div class="col-md-3">
                <label class="form-label">Dietary Type</label>
                <select class="form-select" [(ngModel)]="selectedFoodType" (change)="loadAvailableFood()">
                  <option value="">All Dietary Types</option>
                  <option value="VEGETARIAN">Vegetarian</option>
                  <option value="NON_VEGETARIAN">Non-Vegetarian</option>
                  <option value="VEGAN">Vegan</option>
                </select>
              </div>

              <div class="col-md-2">
                <label class="form-label">City</label>
                <input type="text" class="form-control" placeholder="City..." [(ngModel)]="cityFilter" (input)="loadAvailableFood()">
              </div>
            </div>
          </div>

          <!-- Food Cards Grid -->
          <div class="row g-4">
            <div *ngFor="let d of donations" class="col-md-6 col-xl-4">
              <div class="glass-card h-100 overflow-hidden d-flex flex-column border">
                <div class="position-relative">
                  <img [src]="d.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop'"
                       class="w-100" style="height: 200px; object-fit: cover;">
                  <span class="position-absolute top-0 end-0 m-2 badge bg-dark bg-opacity-75 text-white backdrop-blur">
                    {{ d.category }}
                  </span>
                  <span class="position-absolute bottom-0 start-0 m-2 badge"
                        [ngClass]="d.foodType === 'VEGETARIAN' ? 'bg-success' : 'bg-warning text-dark'">
                    {{ d.foodType }}
                  </span>
                </div>

                <div class="p-3 flex-grow-1 d-flex flex-column justify-content-between">
                  <div>
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <h5 class="fw-bold text-dark m-0">{{ d.foodName }}</h5>
                      <span class="badge-status badge-AVAILABLE">AVAILABLE</span>
                    </div>

                    <div class="text-sm text-muted mb-2">
                      <i class="bi bi-shop text-success me-1"></i><strong>{{ d.donorOrganization }}</strong>
                      <div class="text-xs text-secondary mt-1">
                        <i class="bi bi-geo-alt text-danger me-1"></i>{{ d.pickupAddress }}, {{ d.pickupCity }}
                      </div>
                    </div>

                    <p class="text-secondary text-sm mb-3">
                      {{ d.description ? (d.description | slice:0:110) + '...' : 'Fresh surplus food available for pickup.' }}
                    </p>

                    <!-- Key Details Pill Row -->
                    <div class="p-2 bg-light rounded-3 border mb-3 text-xs">
                      <div class="row g-1 text-center">
                        <div class="col-4 border-end">
                          <span class="text-muted d-block">Quantity</span>
                          <strong class="text-dark">{{ d.quantity }} {{ d.quantityUnit }}</strong>
                        </div>
                        <div class="col-4 border-end">
                          <span class="text-muted d-block">Servings</span>
                          <strong class="text-dark">{{ d.servingsCount }} pers.</strong>
                        </div>
                        <div class="col-4">
                          <span class="text-muted d-block">Condition</span>
                          <strong class="text-dark">{{ d.foodCondition }}</strong>
                        </div>
                      </div>
                    </div>

                    <div class="text-xs text-danger mb-3">
                      <i class="bi bi-hourglass-split me-1"></i> Best Before: <strong>{{ formatDateTime(d.expiryDateTime) }}</strong>
                    </div>
                  </div>

                  <div class="pt-2 border-top d-flex gap-2">
                    <button class="btn btn-foodlink btn-sm flex-grow-1" (click)="openRequestModal(d)">
                      <i class="bi bi-send-fill me-1"></i> Request This Food
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div *ngIf="donations.length === 0" class="col-12 text-center py-5 text-muted">
              <i class="bi bi-search fs-1 d-block mb-3 text-secondary"></i>
              <h4>No Surplus Food Found</h4>
              <p>There are no active available food donations matching your filters right now.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Request Food Modal Dialog -->
    <div class="modal-overlay" *ngIf="requestModalDonation" (click)="requestModalDonation = null">
      <div class="modal-dialog-box" (click)="$event.stopPropagation()">
        <div class="p-4 border-bottom d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-2">
            <i class="bi bi-send-fill text-success fs-4"></i>
            <h5 class="m-0 fw-bold">Request Surplus Food</h5>
          </div>
          <button type="button" class="btn-close" (click)="requestModalDonation = null"></button>
        </div>

        <div class="p-4">
          <div class="p-3 bg-light rounded-3 border mb-3">
            <div class="d-flex justify-content-between">
              <h5 class="fw-bold text-dark m-0">{{ requestModalDonation.foodName }}</h5>
              <span class="badge bg-success">{{ requestModalDonation.quantity }} {{ requestModalDonation.quantityUnit }} Available</span>
            </div>
            <div class="text-sm text-muted mt-1">
              Donor: {{ requestModalDonation.donorOrganization }} &bull; {{ requestModalDonation.pickupCity }}
            </div>
          </div>

          <form (ngSubmit)="submitRequest()">
            <div class="mb-3">
              <label class="form-label">Requested Quantity (in {{ requestModalDonation.quantityUnit }}) *</label>
              <input type="number" step="0.5" min="1" [max]="requestModalDonation.quantity" class="form-control" [(ngModel)]="requestedQuantity" name="requestedQuantity" required>
              <small class="text-muted">You can request all or a portion of the available food.</small>
            </div>

            <div class="mb-4">
              <label class="form-label">Message to Donor *</label>
              <textarea class="form-control" rows="3" [(ngModel)]="requestMessage" name="requestMessage" required placeholder="Describe how this food will be distributed (e.g., evening soup kitchen, youth shelter dinner, etc.)..."></textarea>
            </div>

            <div class="d-flex justify-content-end gap-2 border-top pt-3">
              <button type="button" class="btn btn-outline-secondary" (click)="requestModalDonation = null">Cancel</button>
              <button type="submit" class="btn btn-foodlink" [disabled]="isSubmittingRequest">
                <span *ngIf="isSubmittingRequest" class="spinner-border spinner-border-sm me-2"></span>
                <i class="bi bi-check2-circle me-1"></i> Confirm & Send Request
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class BrowseFoodComponent implements OnInit {
  private donationService = inject(DonationService);
  private requestService = inject(RequestService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  donations: DonationDto[] = [];

  searchKeyword = '';
  selectedCategory = '';
  selectedFoodType = '';
  cityFilter = '';

  requestModalDonation: DonationDto | null = null;
  requestedQuantity: number = 0;
  requestMessage: string = '';
  isSubmittingRequest: boolean = false;

  ngOnInit() {
    this.loadAvailableFood();
  }

  loadAvailableFood() {
    this.donationService.getAvailableDonations({
      search: this.searchKeyword,
      category: this.selectedCategory,
      foodType: this.selectedFoodType,
      city: this.cityFilter
    }).subscribe({
      next: (list) => this.donations = list,
      error: () => {}
    });
  }

  openRequestModal(d: DonationDto) {
    this.requestModalDonation = d;
    this.requestedQuantity = d.quantity;
    this.requestMessage = 'We would like to collect this surplus food for our community feeding program.';
  }

  submitRequest() {
    if (!this.requestModalDonation || this.requestedQuantity <= 0) return;

    this.isSubmittingRequest = true;
    this.requestService.createRequest({
      donationId: this.requestModalDonation.id,
      requestedQuantity: this.requestedQuantity,
      message: this.requestMessage
    }).subscribe({
      next: () => {
        this.isSubmittingRequest = false;
        this.toastService.success('Your food request was sent to the donor!');
        this.requestModalDonation = null;
        this.loadAvailableFood();
      },
      error: (err) => {
        this.isSubmittingRequest = false;
        this.toastService.error(err.error?.message || 'Failed to submit request.');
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
