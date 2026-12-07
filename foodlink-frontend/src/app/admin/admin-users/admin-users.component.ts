import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AdminService } from '../../services/admin.service';
import { ToastService } from '../../services/toast.service';
import { UserDto, UserRole } from '../../models/user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'User Management'" 
          [pageSubtitle]="'Manage system accounts across all platform roles'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Filter Controls -->
          <div class="glass-card p-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div class="d-flex flex-wrap align-items-center gap-2 flex-grow-1">
              <div class="input-group" style="max-width: 280px;">
                <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
                <input type="text" class="form-control border-start-0" placeholder="Search name or email..." [(ngModel)]="searchKeyword" (input)="loadUsers()">
              </div>

              <select class="form-select" style="max-width: 200px;" [(ngModel)]="selectedRole" (change)="loadUsers()">
                <option value="">All Roles</option>
                <option value="ROLE_DONOR">Food Donors</option>
                <option value="ROLE_NGO">NGOs / Charities</option>
                <option value="ROLE_VOLUNTEER">Volunteers</option>
                <option value="ROLE_ADMIN">Administrators</option>
              </select>
            </div>

            <div class="text-muted text-sm">
              Showing <strong>{{ users.length }}</strong> registered users
            </div>
          </div>

          <!-- Users Table -->
          <div class="glass-card p-4">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase text-xs text-muted">
                    <th>User / Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Organization / Info</th>
                    <th>City</th>
                    <th>Status</th>
                    <th class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let u of users">
                    <td>
                      <div class="fw-bold text-dark">{{ u.fullName }}</div>
                      <small class="text-muted">{{ u.phone || 'No phone' }}</small>
                    </td>
                    <td>{{ u.email }}</td>
                    <td>
                      <span class="badge" [ngClass]="getRoleBadgeClass(u.role)">
                        {{ getRoleDisplayName(u.role) }}
                      </span>
                    </td>
                    <td>
                      <span *ngIf="u.organizationOrNgoName" class="fw-semibold">{{ u.organizationOrNgoName }}</span>
                      <span *ngIf="u.vehicleType" class="badge bg-light text-dark border">Vehicle: {{ u.vehicleType }}</span>
                      <span *ngIf="!u.organizationOrNgoName && !u.vehicleType" class="text-muted">&mdash;</span>
                    </td>
                    <td>{{ u.city || 'N/A' }}</td>
                    <td>
                      <span class="badge" [ngClass]="u.status === 'ACTIVE' ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'">
                        {{ u.status }}
                      </span>
                    </td>
                    <td class="text-end">
                      <div class="btn-group btn-group-sm">
                        <button class="btn" [ngClass]="u.status === 'ACTIVE' ? 'btn-outline-warning' : 'btn-outline-success'" 
                                (click)="toggleStatus(u)" title="Toggle Status">
                          <i class="bi" [ngClass]="u.status === 'ACTIVE' ? 'bi-pause-circle' : 'bi-play-circle'"></i>
                          {{ u.status === 'ACTIVE' ? 'Deactivate' : 'Activate' }}
                        </button>
                        <button *ngIf="u.role !== 'ROLE_ADMIN'" class="btn btn-outline-danger" (click)="deleteUser(u)" title="Delete User">
                          <i class="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr *ngIf="users.length === 0">
                    <td colspan="7" class="text-center py-4 text-muted">No users found.</td>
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
export class AdminUsersComponent implements OnInit {
  private adminService = inject(AdminService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  users: UserDto[] = [];
  selectedRole: string = '';
  searchKeyword: string = '';

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    const roleArg = this.selectedRole ? (this.selectedRole as UserRole) : undefined;
    this.adminService.getUsers(roleArg, this.searchKeyword).subscribe({
      next: (data) => this.users = data,
      error: () => {}
    });
  }

  toggleStatus(u: UserDto) {
    this.adminService.toggleUserStatus(u.id).subscribe({
      next: (res) => {
        u.status = res.status;
        this.toastService.success(`User status updated to ${res.status}`);
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to update user status.');
      }
    });
  }

  deleteUser(u: UserDto) {
    if (confirm(`Are you sure you want to delete user account '${u.email}'?`)) {
      this.adminService.deleteUser(u.id).subscribe({
        next: () => {
          this.toastService.success('User deleted successfully.');
          this.loadUsers();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Failed to delete user.');
        }
      });
    }
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'ROLE_DONOR': return 'bg-success bg-opacity-10 text-success border border-success border-opacity-25';
      case 'ROLE_NGO': return 'bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25';
      case 'ROLE_VOLUNTEER': return 'bg-warning bg-opacity-10 text-dark border border-warning border-opacity-25';
      case 'ROLE_ADMIN': return 'bg-dark text-white';
      default: return 'bg-light text-dark';
    }
  }

  getRoleDisplayName(role: string): string {
    switch (role) {
      case 'ROLE_DONOR': return 'DONOR';
      case 'ROLE_NGO': return 'NGO';
      case 'ROLE_VOLUNTEER': return 'VOLUNTEER';
      case 'ROLE_ADMIN': return 'ADMIN';
      default: return role;
    }
  }
}
