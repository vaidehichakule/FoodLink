import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { RequestService } from '../../services/request.service';
import { ToastService } from '../../services/toast.service';
import { RequestDto } from '../../models/request.model';

@Component({
  selector: 'app-donor-requests',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'Donation Requests'" 
          [pageSubtitle]="'Incoming food requests from verified charitable organizations'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <div class="glass-card p-4">
            <h5 class="fw-bold mb-3">All Received NGO Requests</h5>

            <div class="row g-4">
              <div *ngFor="let req of requests" class="col-lg-6">
                <div class="p-4 rounded-4 border bg-white shadow-sm h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div class="d-flex justify-content-between align-items-center mb-3">
                      <span class="badge bg-light text-dark border">{{ req.foodCategory }}</span>
                      <span class="badge-status badge-{{ req.status }}">{{ req.status }}</span>
                    </div>

                    <h5 class="fw-bold text-dark mb-1">{{ req.foodName }}</h5>
                    <div class="text-sm text-muted mb-3">
                      <i class="bi bi-clock me-1"></i> Requested: {{ formatDateTime(req.requestedAt) }}
                    </div>

                    <!-- NGO Info Box -->
                    <div class="p-3 bg-light rounded-3 border mb-3">
                      <div class="fw-bold text-dark mb-1 d-flex align-items-center gap-1">
                        <i class="bi bi-building text-primary"></i> {{ req.ngoName }}
                      </div>
                      <div class="text-sm text-secondary mb-1">
                        <i class="bi bi-geo-alt text-danger me-1"></i> {{ req.ngoAddress }}
                      </div>
                      <div class="text-sm text-secondary">
                        <i class="bi bi-telephone me-1"></i> {{ req.ngoPhone }}
                      </div>
                    </div>

                    <!-- Message & Requested Quantity -->
                    <div class="p-3 rounded-3 bg-success bg-opacity-10 border border-success border-opacity-25 mb-3">
                      <div class="d-flex justify-content-between align-items-center mb-1">
                        <span class="text-xs fw-bold text-uppercase text-success">Requested Amount</span>
                        <strong class="text-success fs-5">{{ req.requestedQuantity }} {{ req.quantityUnit }}</strong>
                      </div>
                      <p class="m-0 text-sm text-secondary">
                        <em>"{{ req.message || 'No additional message provided.' }}"</em>
                      </p>
                    </div>
                  </div>

                  <!-- Actions -->
                  <div *ngIf="req.status === 'PENDING'" class="d-flex gap-2 pt-2 border-top">
                    <button class="btn btn-success flex-grow-1" (click)="accept(req.id)">
                      <i class="bi bi-check-circle-fill me-1"></i> Accept Request & Coordinate Pickup
                    </button>
                    <button class="btn btn-outline-danger" (click)="reject(req.id)">
                      <i class="bi bi-x-circle me-1"></i> Reject
                    </button>
                  </div>

                  <div *ngIf="req.status !== 'PENDING'" class="text-muted text-sm pt-2 border-top">
                    Responded: {{ formatDateTime(req.respondedAt || '') }}
                  </div>
                </div>
              </div>

              <div *ngIf="requests.length === 0" class="col-12 text-center py-5 text-muted">
                <i class="bi bi-inbox fs-1 d-block mb-2 text-secondary"></i>
                <p>You have not received any requests from NGOs yet.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DonorRequestsComponent implements OnInit {
  private requestService = inject(RequestService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  requests: RequestDto[] = [];

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.requestService.getDonorRequests().subscribe({
      next: (data) => this.requests = data,
      error: () => {}
    });
  }

  accept(id: number) {
    this.requestService.acceptRequest(id).subscribe({
      next: () => {
        this.toastService.success('Request accepted! Pickup scheduled.');
        this.loadRequests();
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to accept request.');
      }
    });
  }

  reject(id: number) {
    this.requestService.rejectRequest(id).subscribe({
      next: () => {
        this.toastService.info('Request rejected.');
        this.loadRequests();
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to reject request.');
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
