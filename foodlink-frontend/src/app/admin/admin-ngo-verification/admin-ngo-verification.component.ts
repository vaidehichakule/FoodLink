import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AdminService } from '../../services/admin.service';
import { ToastService } from '../../services/toast.service';
import { UserDto } from '../../models/user.model';

@Component({
  selector: 'app-admin-ngo-verification',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'NGO Partner Verifications'" 
          [pageSubtitle]="'Review charitable documentation and authorize food distribution access'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <div class="row g-4">
            <div *ngFor="let u of ngos" class="col-lg-6">
              <div class="glass-card p-4 h-100 d-flex flex-column justify-content-between border">
                <div>
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge" [ngClass]="u.isVerified ? 'bg-success bg-opacity-10 text-success border border-success' : 'bg-warning bg-opacity-10 text-dark border border-warning'">
                      <i class="bi" [ngClass]="u.isVerified ? 'bi-shield-check me-1' : 'bi-hourglass-split me-1'"></i>
                      {{ u.isVerified ? 'VERIFIED PARTNER' : 'PENDING VERIFICATION' }}
                    </span>
                    <span class="badge" [ngClass]="u.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'">
                      {{ u.status }}
                    </span>
                  </div>

                  <h4 class="fw-bold text-dark mb-1">{{ u.organizationOrNgoName || u.fullName }}</h4>
                  <div class="text-sm text-muted mb-3">
                    <i class="bi bi-file-earmark-text text-primary me-1"></i> Registration No: <strong>{{ u.registrationNumber || 'Pending' }}</strong>
                  </div>

                  <!-- Details Box -->
                  <div class="p-3 bg-light rounded-3 border mb-3 text-sm">
                    <div class="mb-1"><strong>Representative:</strong> {{ u.fullName }}</div>
                    <div class="mb-1"><strong>Email:</strong> {{ u.email }}</div>
                    <div class="mb-1"><strong>Phone:</strong> {{ u.phone || 'N/A' }}</div>
                    <div class="mb-1"><strong>Center Address:</strong> {{ u.address || 'N/A' }}, {{ u.city }}</div>
                    <div><strong>Registered Since:</strong> {{ u.createdAt | date }}</div>
                  </div>
                </div>

                <!-- Action Buttons -->
                <div class="pt-3 border-top d-flex gap-2">
                  <button *ngIf="!u.isVerified" class="btn btn-success flex-grow-1" (click)="verify(u, true)">
                    <i class="bi bi-check-circle-fill me-1"></i> Approve & Verify NGO
                  </button>
                  <button *ngIf="u.isVerified" class="btn btn-outline-warning flex-grow-1" (click)="verify(u, false)">
                    <i class="bi bi-x-circle me-1"></i> Revoke Verification
                  </button>
                  <button class="btn btn-outline-secondary" (click)="toggleActive(u)">
                    {{ u.status === 'ACTIVE' ? 'Deactivate' : 'Activate' }}
                  </button>
                </div>
              </div>
            </div>

            <div *ngIf="ngos.length === 0" class="col-12 text-center py-5 text-muted">
              <i class="bi bi-building fs-1 d-block mb-2 text-secondary"></i>
              <p>No NGO registrations found.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminNgoVerificationComponent implements OnInit {
  private adminService = inject(AdminService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  ngos: UserDto[] = [];

  ngOnInit() {
    this.loadNgos();
  }

  loadNgos() {
    this.adminService.getUsers('ROLE_NGO').subscribe({
      next: (data) => this.ngos = data,
      error: () => {}
    });
  }

  verify(u: UserDto, status: boolean) {
    const notes = status ? 'Verified by Admin based on valid charitable registry.' : 'Revoked by Admin.';
    this.adminService.verifyNgo(u.id, status, notes).subscribe({
      next: (res) => {
        u.isVerified = res.isVerified;
        u.status = res.status;
        this.toastService.success(`NGO ${u.organizationOrNgoName} verification updated to ${status ? 'VERIFIED' : 'UNVERIFIED'}`);
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to update verification.');
      }
    });
  }

  toggleActive(u: UserDto) {
    this.adminService.toggleUserStatus(u.id).subscribe({
      next: (res) => {
        u.status = res.status;
        this.toastService.success(`Status updated to ${res.status}`);
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to update status.');
      }
    });
  }
}
