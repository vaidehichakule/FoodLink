import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { RequestService } from '../../services/request.service';
import { RequestDto } from '../../models/request.model';

@Component({
  selector: 'app-my-requests',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'My Food Requests'" 
          [pageSubtitle]="'Status of all your submitted donation requests'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Status Tabs -->
          <div class="d-flex flex-wrap gap-2 mb-4">
            <button class="btn btn-sm" [ngClass]="currentTab === 'ALL' ? 'btn-primary' : 'btn-light border'" (click)="setTab('ALL')">All Requests</button>
            <button class="btn btn-sm" [ngClass]="currentTab === 'PENDING' ? 'btn-warning text-dark' : 'btn-light border'" (click)="setTab('PENDING')">Pending</button>
            <button class="btn btn-sm" [ngClass]="currentTab === 'ACCEPTED' ? 'btn-success text-white' : 'btn-light border'" (click)="setTab('ACCEPTED')">Accepted</button>
            <button class="btn btn-sm" [ngClass]="currentTab === 'REJECTED' ? 'btn-danger text-white' : 'btn-light border'" (click)="setTab('REJECTED')">Rejected</button>
          </div>

          <div class="glass-card p-4">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase text-xs text-muted">
                    <th>Donation Item</th>
                    <th>Donor Name</th>
                    <th>Requested Quantity</th>
                    <th>Pickup Location</th>
                    <th>Requested At</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let r of filteredRequests">
                    <td>
                      <div class="fw-bold text-dark">{{ r.foodName }}</div>
                      <span class="badge bg-light text-dark border">{{ r.foodCategory }}</span>
                    </td>
                    <td>
                      <strong>{{ r.donorOrganization }}</strong>
                      <div class="text-xs text-muted">{{ r.donorName }}</div>
                    </td>
                    <td class="fw-semibold text-success">
                      {{ r.requestedQuantity }} {{ r.quantityUnit }}
                    </td>
                    <td class="text-sm">
                      <i class="bi bi-geo-alt text-danger me-1"></i>{{ r.pickupAddress }}, {{ r.pickupCity }}
                    </td>
                    <td class="text-sm">
                      {{ formatDateTime(r.requestedAt) }}
                    </td>
                    <td>
                      <span class="badge-status badge-{{ r.status }}">{{ r.status }}</span>
                    </td>
                    <td>
                      <a *ngIf="r.status === 'ACCEPTED'" routerLink="/ngo/received" class="btn btn-sm btn-outline-success">
                        <i class="bi bi-box2-heart me-1"></i> View Delivery
                      </a>
                      <span *ngIf="r.status !== 'ACCEPTED'" class="text-muted text-sm">&mdash;</span>
                    </td>
                  </tr>
                  <tr *ngIf="filteredRequests.length === 0">
                    <td colspan="7" class="text-center py-4 text-muted">
                      No food requests found in this status category.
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
export class MyRequestsComponent implements OnInit {
  private requestService = inject(RequestService);

  isSidebarOpen = false;
  requests: RequestDto[] = [];
  filteredRequests: RequestDto[] = [];
  currentTab = 'ALL';

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.requestService.getNgoRequests().subscribe({
      next: (list) => {
        this.requests = list;
        this.setTab(this.currentTab);
      },
      error: () => {}
    });
  }

  setTab(tab: string) {
    this.currentTab = tab;
    if (tab === 'ALL') {
      this.filteredRequests = this.requests;
    } else {
      this.filteredRequests = this.requests.filter(r => r.status === tab);
    }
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
