import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { PickupService } from '../../services/pickup.service';
import { ToastService } from '../../services/toast.service';
import { PickupTaskDto, TaskStatus } from '../../models/pickup.model';

@Component({
  selector: 'app-volunteer-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'Pickup & Delivery Tasks'" 
          [pageSubtitle]="'Execute food transit from donor commercial kitchens to destination NGOs'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <div class="row g-4">
            <div *ngFor="let t of tasks" class="col-lg-6">
              <div class="glass-card p-4 h-100 d-flex flex-column justify-content-between border">
                <div>
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge bg-secondary">Task #{{ t.id }}</span>
                    <span class="badge-status badge-{{ t.status }}">{{ t.status }}</span>
                  </div>

                  <h4 class="fw-bold text-dark mb-1">{{ t.foodName }}</h4>
                  <div class="fw-bold text-success fs-5 mb-3">
                    {{ t.quantity }} {{ t.quantityUnit }} ({{ t.servingsCount }} servings)
                  </div>

                  <!-- Pickup From (Donor) -->
                  <div class="p-3 bg-light rounded-3 border mb-3">
                    <div class="d-flex align-items-center gap-2 mb-1">
                      <span class="badge bg-success rounded-circle p-1"><i class="bi bi-arrow-up text-white"></i></span>
                      <strong class="text-dark">PICKUP FROM (DONOR):</strong>
                    </div>
                    <div class="fw-bold text-dark ps-4">{{ t.donorOrganization }}</div>
                    <div class="text-sm text-secondary ps-4">{{ t.pickupAddress }}, {{ t.pickupCity }}</div>
                    <div class="text-xs text-muted ps-4 mt-1">Contact: {{ t.donorName }} &bull; {{ t.donorPhone }}</div>
                  </div>

                  <!-- Deliver To (NGO) -->
                  <div class="p-3 bg-light rounded-3 border mb-3">
                    <div class="d-flex align-items-center gap-2 mb-1">
                      <span class="badge bg-primary rounded-circle p-1"><i class="bi bi-arrow-down text-white"></i></span>
                      <strong class="text-dark">DELIVER TO (NGO):</strong>
                    </div>
                    <div class="fw-bold text-dark ps-4">{{ t.ngoName }}</div>
                    <div class="text-sm text-secondary ps-4">{{ t.deliveryAddress || 'Central Food Distribution Point' }}, {{ t.deliveryCity }}</div>
                    <div class="text-xs text-muted ps-4 mt-1">Contact: {{ t.ngoPhone }}</div>
                  </div>

                  <div *ngIf="t.instructions" class="text-xs text-muted mb-3 p-2 bg-warning bg-opacity-10 rounded border">
                    <i class="bi bi-info-circle me-1"></i> Instructions: {{ t.instructions }}
                  </div>

                  <!-- Workflow Status Progress Stepper -->
                  <div class="mb-3 p-2 bg-light rounded-3 border text-center text-xs">
                    <div class="d-flex justify-content-between align-items-center fw-bold text-muted">
                      <span [class.text-success]="isStepDone(t, 'ACCEPTED')">1. Accepted</span>
                      <i class="bi bi-arrow-right"></i>
                      <span [class.text-success]="isStepDone(t, 'ON_THE_WAY')">2. On The Way</span>
                      <i class="bi bi-arrow-right"></i>
                      <span [class.text-success]="isStepDone(t, 'FOOD_COLLECTED')">3. Collected</span>
                      <i class="bi bi-arrow-right"></i>
                      <span [class.text-success]="isStepDone(t, 'DELIVERED')">4. Delivered</span>
                    </div>
                  </div>
                </div>

                <!-- Action Controls Based on Status -->
                <div class="pt-3 border-top">
                  <!-- If ASSIGNED -->
                  <div *ngIf="t.status === 'ASSIGNED'">
                    <button class="btn btn-foodlink w-100 py-2 fs-6" (click)="acceptTask(t.id)">
                      <i class="bi bi-check2-circle me-1"></i> Accept Pickup Task
                    </button>
                  </div>

                  <!-- If ACCEPTED -->
                  <div *ngIf="t.status === 'ACCEPTED'" class="d-flex gap-2">
                    <button class="btn btn-primary w-100 py-2" (click)="updateStatus(t.id, 'ON_THE_WAY')">
                      <i class="bi bi-bicycle me-1"></i> Start Ride (On The Way)
                    </button>
                  </div>

                  <!-- If ON_THE_WAY -->
                  <div *ngIf="t.status === 'ON_THE_WAY'" class="d-flex gap-2">
                    <button class="btn btn-warning text-dark w-100 py-2 fw-bold" (click)="updateStatus(t.id, 'FOOD_COLLECTED')">
                      <i class="bi bi-box2-fill me-1"></i> Food Collected from Donor
                    </button>
                  </div>

                  <!-- If FOOD_COLLECTED -->
                  <div *ngIf="t.status === 'FOOD_COLLECTED'" class="d-flex gap-2">
                    <button class="btn btn-success w-100 py-2 fw-bold" (click)="updateStatus(t.id, 'DELIVERED')">
                      <i class="bi bi-geo-alt-fill me-1"></i> Mark Delivered to NGO
                    </button>
                  </div>

                  <!-- If DELIVERED -->
                  <div *ngIf="t.status === 'DELIVERED'" class="alert alert-info py-2 px-3 text-center text-sm m-0">
                    <i class="bi bi-clock-history me-1"></i> Delivered! Waiting for NGO receipt confirmation.
                    <button class="btn btn-sm btn-outline-success ms-2" (click)="updateStatus(t.id, 'COMPLETED')">Complete Now</button>
                  </div>

                  <!-- If COMPLETED -->
                  <div *ngIf="t.status === 'COMPLETED'" class="alert alert-success py-2 px-3 text-center text-sm m-0">
                    <i class="bi bi-check-circle-fill me-1"></i> Task Successfully Completed!
                  </div>
                </div>
              </div>
            </div>

            <div *ngIf="tasks.length === 0" class="col-12 text-center py-5 text-muted">
              <i class="bi bi-bicycle fs-1 d-block mb-2 text-secondary"></i>
              <p>No tasks currently assigned or in the volunteer pool.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class VolunteerTasksComponent implements OnInit {
  private pickupService = inject(PickupService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  tasks: PickupTaskDto[] = [];

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    this.pickupService.getVolunteerTasks().subscribe({
      next: (data) => this.tasks = data,
      error: () => {}
    });
  }

  acceptTask(id: number) {
    this.pickupService.acceptTask(id).subscribe({
      next: () => {
        this.toastService.success('You have accepted this pickup task!');
        this.loadTasks();
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to accept task.');
      }
    });
  }

  updateStatus(id: number, status: TaskStatus) {
    this.pickupService.updateStatus(id, { status, remarks: 'Updated via volunteer app' }).subscribe({
      next: () => {
        this.toastService.success(`Status updated to ${status}!`);
        this.loadTasks();
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to update status.');
      }
    });
  }

  isStepDone(t: PickupTaskDto, step: TaskStatus): boolean {
    const order: TaskStatus[] = ['ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'FOOD_COLLECTED', 'DELIVERED', 'COMPLETED'];
    return order.indexOf(t.status) >= order.indexOf(step);
  }
}
