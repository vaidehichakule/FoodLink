import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AdminService } from '../../services/admin.service';
import { ToastService } from '../../services/toast.service';
import { DonationDto } from '../../models/donation.model';

@Component({
  selector: 'app-admin-donations',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'System Food Listings Management'" 
          [pageSubtitle]="'Audit all food donations, track expired goods, and moderate content'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Filters & Actions Header -->
          <div class="glass-card p-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div class="d-flex flex-wrap align-items-center gap-2 flex-grow-1">
              <div class="input-group" style="max-width: 280px;">
                <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
                <input type="text" class="form-control border-start-0" placeholder="Search item or donor..." [(ngModel)]="searchTerm" (input)="applyFilters()">
              </div>

              <select class="form-select" style="max-width: 200px;" [(ngModel)]="selectedStatus" (change)="loadDonations()">
                <option value="">All Statuses</option>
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
            </div>

            <div class="text-muted text-sm">
              Total listings: <strong>{{ filteredDonations.length }}</strong>
            </div>
          </div>

          <!-- Table -->
          <div class="glass-card p-4">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase text-xs text-muted">
                    <th>ID</th>
                    <th>Food Item</th>
                    <th>Donor Organization</th>
                    <th>Quantity</th>
                    <th>Servings</th>
                    <th>Expiry Time</th>
                    <th>Status</th>
                    <th class="text-end">Moderation</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let d of filteredDonations">
                    <td class="text-muted">#{{ d.id }}</td>
                    <td>
                      <div class="fw-bold text-dark">{{ d.foodName }}</div>
                      <span class="badge bg-light text-dark border">{{ d.category }}</span>
                    </td>
                    <td>
                      <strong>{{ d.donorOrganization }}</strong>
                      <div class="text-xs text-muted">{{ d.pickupCity }}</div>
                    </td>
                    <td class="fw-semibold">{{ d.quantity }} {{ d.quantityUnit }}</td>
                    <td>{{ d.servingsCount }}</td>
                    <td class="text-sm">
                      <div [class.text-danger]="isExpired(d)">{{ formatDateTime(d.expiryDateTime) }}</div>
                    </td>
                    <td>
                      <span class="badge-status badge-{{ d.status }}">{{ d.status }}</span>
                    </td>
                    <td class="text-end">
                      <button class="btn btn-outline-danger btn-sm" (click)="removeListing(d)" title="Remove Listing">
                        <i class="bi bi-trash me-1"></i> Remove
                      </button>
                    </td>
                  </tr>
                  <tr *ngIf="filteredDonations.length === 0">
                    <td colspan="8" class="text-center py-4 text-muted">No donations found.</td>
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
export class AdminDonationsComponent implements OnInit {
  private adminService = inject(AdminService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  donations: DonationDto[] = [];
  filteredDonations: DonationDto[] = [];
  selectedStatus: string = '';
  searchTerm: string = '';

  ngOnInit() {
    this.loadDonations();
  }

  loadDonations() {
    this.adminService.getAllDonations(this.selectedStatus || undefined).subscribe({
      next: (list) => {
        this.donations = list;
        this.applyFilters();
      },
      error: () => {}
    });
  }

  applyFilters() {
    this.filteredDonations = this.donations.filter(d => {
      if (this.searchTerm) {
        const s = this.searchTerm.toLowerCase();
        return d.foodName.toLowerCase().includes(s) || d.donorOrganization.toLowerCase().includes(s);
      }
      return true;
    });
  }

  removeListing(d: DonationDto) {
    if (confirm(`Are you sure you want to remove listing '${d.foodName}'?`)) {
      this.adminService.deleteDonation(d.id).subscribe({
        next: () => {
          this.toastService.success('Listing removed successfully.');
          this.loadDonations();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Failed to remove listing.');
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
