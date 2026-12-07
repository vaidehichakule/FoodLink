import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { PickupService } from '../../services/pickup.service';
import { ToastService } from '../../services/toast.service';
import { PickupTaskDto } from '../../models/pickup.model';

@Component({
  selector: 'app-volunteer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'Volunteer Dashboard'" 
          [pageSubtitle]="'Coordinate food pickups from commercial donors to partner NGOs'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Stats Grid -->
          <div class="row g-3 mb-4">
            <div class="col-sm-6 col-xl-3">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Available Pickups</div>
                  <h3 class="fw-bold m-0 mt-1 text-primary">{{ stats?.availableTasks || 0 }}</h3>
                </div>
                <div class="stat-icon bg-primary bg-opacity-10 text-primary">
                  <i class="bi bi-geo-alt"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-3">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Assigned to You</div>
                  <h3 class="fw-bold m-0 mt-1 text-warning">{{ stats?.assignedTasks || 0 }}</h3>
                </div>
                <div class="stat-icon bg-warning bg-opacity-10 text-warning">
                  <i class="bi bi-clock"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-3">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">In-Progress Tasks</div>
                  <h3 class="fw-bold m-0 mt-1 text-info">{{ stats?.activeTasks || 0 }}</h3>
                </div>
                <div class="stat-icon bg-info bg-opacity-10 text-info">
                  <i class="bi bi-truck"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-3">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Completed Deliveries</div>
                  <h3 class="fw-bold m-0 mt-1 text-success">{{ stats?.completedTasks || 0 }}</h3>
                </div>
                <div class="stat-icon bg-success bg-opacity-10 text-success">
                  <i class="bi bi-check2-all"></i>
                </div>
              </div>
            </div>
          </div>

          <!-- Active Task Spotlight -->
          <div class="glass-card p-4 mb-4" *ngIf="currentActiveTask">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <span class="badge bg-warning text-dark mb-1">TASK IN PROGRESS</span>
                <h4 class="fw-bold m-0 text-dark">{{ currentActiveTask.foodName }}</h4>
              </div>
              <span class="badge-status badge-{{ currentActiveTask.status }} fs-6">{{ currentActiveTask.status }}</span>
            </div>

            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <div class="p-3 bg-light rounded-3 border">
                  <h6 class="fw-bold text-success mb-1"><i class="bi bi-arrow-up-circle-fill me-1"></i> Pickup Location (Donor)</h6>
                  <div class="fw-bold text-dark">{{ currentActiveTask.donorOrganization }}</div>
                  <div class="text-sm text-secondary">{{ currentActiveTask.pickupAddress }}, {{ currentActiveTask.pickupCity }}</div>
                  <div class="text-sm text-muted mt-1">Contact: {{ currentActiveTask.donorPhone }} ({{ currentActiveTask.donorName }})</div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="p-3 bg-light rounded-3 border">
                  <h6 class="fw-bold text-primary mb-1"><i class="bi bi-arrow-down-circle-fill me-1"></i> Delivery Drop-off (NGO)</h6>
                  <div class="fw-bold text-dark">{{ currentActiveTask.ngoName }}</div>
                  <div class="text-sm text-secondary">{{ currentActiveTask.deliveryAddress || 'Central Shelter' }}, {{ currentActiveTask.deliveryCity }}</div>
                  <div class="text-sm text-muted mt-1">Contact: {{ currentActiveTask.ngoPhone }}</div>
                </div>
              </div>
            </div>

            <div class="d-flex justify-content-between align-items-center pt-2 border-top">
              <div class="fw-bold text-dark">
                Quantity: <span class="text-success">{{ currentActiveTask.quantity }} {{ currentActiveTask.quantityUnit }}</span>
              </div>
              <a routerLink="/volunteer/tasks" class="btn btn-foodlink btn-sm">
                Open Task Stepper <i class="bi bi-arrow-right ms-1"></i>
              </a>
            </div>
          </div>

          <!-- Quick Available Tasks Table -->
          <div class="glass-card p-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold m-0 text-dark">Your Assigned & Available Tasks</h5>
              <a routerLink="/volunteer/tasks" class="btn btn-sm btn-outline-secondary">View All</a>
            </div>

            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase text-xs text-muted">
                    <th>Food Item</th>
                    <th>Pickup (Donor)</th>
                    <th>Destination (NGO)</th>
                    <th>Quantity</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let t of tasks.slice(0, 5)">
                    <td>
                      <div class="fw-bold text-dark">{{ t.foodName }}</div>
                    </td>
                    <td>
                      <div class="fw-bold text-dark">{{ t.donorOrganization }}</div>
                      <small class="text-muted">{{ t.pickupCity }}</small>
                    </td>
                    <td>
                      <div class="fw-bold text-dark">{{ t.ngoName }}</div>
                      <small class="text-muted">{{ t.deliveryCity }}</small>
                    </td>
                    <td class="fw-semibold text-success">{{ t.quantity }} {{ t.quantityUnit }}</td>
                    <td>
                      <span class="badge-status badge-{{ t.status }}">{{ t.status }}</span>
                    </td>
                    <td>
                      <a routerLink="/volunteer/tasks" class="btn btn-sm btn-outline-primary">Manage</a>
                    </td>
                  </tr>
                  <tr *ngIf="tasks.length === 0">
                    <td colspan="6" class="text-center py-4 text-muted">
                      No tasks currently assigned or available.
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
export class VolunteerDashboardComponent implements OnInit {
  private pickupService = inject(PickupService);

  isSidebarOpen = false;
  stats: any = null;
  tasks: PickupTaskDto[] = [];
  currentActiveTask: PickupTaskDto | null = null;

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.pickupService.getVolunteerStats().subscribe({
      next: (data) => this.stats = data,
      error: () => {}
    });

    this.pickupService.getVolunteerTasks().subscribe({
      next: (list) => {
        this.tasks = list;
        this.currentActiveTask = list.find(t => t.status !== 'COMPLETED' && t.status !== 'ASSIGNED') || null;
      },
      error: () => {}
    });
  }
}
