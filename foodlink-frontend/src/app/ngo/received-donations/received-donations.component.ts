import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { PickupService } from '../../services/pickup.service';
import { ToastService } from '../../services/toast.service';
import { PickupTaskDto } from '../../models/pickup.model';

@Component({
  selector: 'app-received-donations',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'Received Donations & Deliveries'" 
          [pageSubtitle]="'Verify deliveries arriving from volunteers and view receipt history'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Active Incoming Deliveries Requiring Confirmation -->
          <div class="glass-card p-4 mb-4">
            <h5 class="fw-bold mb-1 text-dark">
              <i class="bi bi-truck text-primary me-2"></i> In-Progress Deliveries Arriving
            </h5>
            <p class="text-muted text-sm mb-3">Once volunteer arrives with the food items, click "Confirm Receipt" to complete the redistribution loop.</p>

            <div class="row g-3">
              <div *ngFor="let t of activeTasks" class="col-lg-6">
                <div class="p-4 rounded-4 border bg-white shadow-sm h-100 d-flex flex-column justify-content-between"
                     [ngClass]="t.status === 'DELIVERED' ? 'border-success border-2' : ''">
                  <div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <span class="badge bg-light text-dark border">Task #{{ t.id }}</span>
                      <span class="badge-status badge-{{ t.status }}">{{ t.status }}</span>
                    </div>

                    <h5 class="fw-bold text-dark mb-1">{{ t.foodName }}</h5>
                    <div class="fw-bold text-success fs-5 mb-2">
                      {{ t.quantity }} {{ t.quantityUnit }} ({{ t.servingsCount }} servings)
                    </div>

                    <!-- Donor & Pickup Source -->
                    <div class="p-3 bg-light rounded-3 border mb-3 text-sm">
                      <div class="fw-bold text-dark mb-1"><i class="bi bi-shop text-success me-1"></i> Donor: {{ t.donorOrganization }}</div>
                      <div class="text-muted mb-1"><i class="bi bi-geo-alt me-1"></i> From: {{ t.pickupAddress }}, {{ t.pickupCity }}</div>
                      <div class="text-muted"><i class="bi bi-telephone me-1"></i> Contact: {{ t.donorPhone }} ({{ t.donorName }})</div>
                    </div>

                    <!-- Volunteer Info -->
                    <div class="p-3 rounded-3 border mb-3 text-sm" 
                         [ngClass]="t.volunteerName ? 'bg-primary bg-opacity-10 border-primary border-opacity-25' : 'bg-warning bg-opacity-10 border-warning border-opacity-25'">
                      <div *ngIf="t.volunteerName">
                        <strong class="text-primary d-block mb-1"><i class="bi bi-person-check-fill me-1"></i> Volunteer Assigned: {{ t.volunteerName }}</strong>
                        <div class="text-secondary">Vehicle: {{ t.volunteerVehicle }} &bull; Phone: {{ t.volunteerPhone }}</div>
                      </div>
                      <div *ngIf="!t.volunteerName" class="text-warning text-dark">
                        <i class="bi bi-hourglass-split me-1"></i> Waiting for a volunteer to accept this task.
                      </div>
                    </div>

                    <div *ngIf="t.pickupNotes" class="text-xs text-muted mb-2">
                      <i class="bi bi-chat-left-dots me-1"></i> Volunteer Notes: "{{ t.pickupNotes }}"
                    </div>
                  </div>

                  <!-- Receipt Button -->
                  <div class="pt-3 border-top mt-2">
                    <button class="btn w-100 py-2 fs-6 shadow-sm"
                            [ngClass]="t.status === 'DELIVERED' ? 'btn-success fw-bold' : 'btn-outline-success'"
                            (click)="confirmReceipt(t.id)">
                      <i class="bi bi-check-circle-fill me-1"></i>
                      {{ t.status === 'DELIVERED' ? 'Confirm Food Received (Delivered!)' : 'Confirm Food Received' }}
                    </button>
                    <small *ngIf="t.status !== 'DELIVERED'" class="text-muted text-center d-block mt-1" style="font-size: 0.75rem;">
                      You can confirm receipt now or after volunteer arrives.
                    </small>
                  </div>
                </div>
              </div>

              <div *ngIf="activeTasks.length === 0" class="col-12 text-center py-4 text-muted">
                <i class="bi bi-box2-heart fs-2 d-block mb-2 text-secondary"></i>
                No in-progress deliveries right now.
              </div>
            </div>
          </div>

          <!-- Completed History -->
          <div class="glass-card p-4">
            <h5 class="fw-bold mb-3 text-dark">Completed Food Donations History</h5>

            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase text-xs text-muted">
                    <th>Food Item</th>
                    <th>Donor Organization</th>
                    <th>Delivered Quantity</th>
                    <th>Volunteer</th>
                    <th>Completion Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let t of completedTasks">
                    <td>
                      <div class="fw-bold text-dark">{{ t.foodName }}</div>
                    </td>
                    <td>
                      <strong>{{ t.donorOrganization }}</strong>
                      <div class="text-xs text-muted">{{ t.pickupCity }}</div>
                    </td>
                    <td class="fw-semibold text-success">{{ t.quantity }} {{ t.quantityUnit }}</td>
                    <td>
                      <span *ngIf="t.volunteerName"><i class="bi bi-person-check me-1"></i>{{ t.volunteerName }}</span>
                      <span *ngIf="!t.volunteerName" class="text-muted">&mdash;</span>
                    </td>
                    <td class="text-sm">{{ formatDateTime(t.completedAt || t.assignedAt) }}</td>
                    <td>
                      <span class="badge-status badge-COMPLETED">COMPLETED</span>
                    </td>
                  </tr>
                  <tr *ngIf="completedTasks.length === 0">
                    <td colspan="6" class="text-center py-4 text-muted">
                      No completed donations recorded yet.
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
export class ReceivedDonationsComponent implements OnInit {
  private pickupService = inject(PickupService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  activeTasks: PickupTaskDto[] = [];
  completedTasks: PickupTaskDto[] = [];

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    this.pickupService.getNgoTasks().subscribe({
      next: (list) => {
        this.activeTasks = list.filter(t => t.status !== 'COMPLETED');
        this.completedTasks = list.filter(t => t.status === 'COMPLETED');
      },
      error: () => {}
    });
  }

  confirmReceipt(taskId: number) {
    if (confirm('Confirm that this food donation was safely received and inspected at your center?')) {
      this.pickupService.confirmReceipt(taskId).subscribe({
        next: () => {
          this.toastService.success('Food receipt confirmed! Donation is now marked COMPLETED.');
          this.loadTasks();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Failed to confirm receipt.');
        }
      });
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
