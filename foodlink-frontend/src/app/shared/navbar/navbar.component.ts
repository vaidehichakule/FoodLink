import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { NotificationDto } from '../../models/admin.model';
import { NotificationModalComponent } from '../notification-modal/notification-modal.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, NotificationModalComponent],
  template: `
    <header class="dashboard-header">
      <div class="d-flex align-items-center gap-3">
        <button class="btn btn-sm btn-light d-lg-none" (click)="toggleSidebar.emit()">
          <i class="bi bi-list fs-5"></i>
        </button>
        <div class="d-none d-sm-block">
          <h5 class="m-0 fw-bold text-dark">{{ pageTitle }}</h5>
          <small class="text-muted">{{ pageSubtitle }}</small>
        </div>
      </div>

      <div class="d-flex align-items-center gap-3">
        <!-- Notification Bell -->
        <div class="position-relative">
          <button class="btn btn-light rounded-circle position-relative p-2" 
                  style="width: 44px; height: 44px;"
                  (click)="openNotifications()">
            <i class="bi bi-bell fs-5 text-secondary"></i>
            <span *ngIf="(unreadCount$ | async) as count" 
                  class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                  style="font-size: 0.7rem;">
              {{ count }}
            </span>
          </button>
        </div>

        <!-- User Profile Pill -->
        <div *ngIf="user" class="d-flex align-items-center gap-2 bg-light border rounded-pill px-3 py-1">
          <div class="rounded-circle bg-success text-white fw-bold d-flex align-items-center justify-content-center"
               style="width: 32px; height: 32px; font-size: 0.85rem;">
            {{ getInitials(user.fullName) }}
          </div>
          <div class="d-none d-md-block text-start">
            <div class="fw-bold text-dark" style="font-size: 0.85rem; line-height: 1.1;">
              {{ user.fullName }}
            </div>
            <div class="text-muted" style="font-size: 0.75rem;">
              {{ getRoleDisplayName(user.role) }}
            </div>
          </div>
        </div>

        <!-- Logout Button -->
        <button class="btn btn-outline-danger btn-sm rounded-pill px-3 py-1 d-flex align-items-center gap-1"
                (click)="logout()">
          <i class="bi bi-box-arrow-right"></i>
          <span class="d-none d-sm-inline">Logout</span>
        </button>
      </div>
    </header>

    <app-notification-modal 
      *ngIf="showNotificationsModal"
      [notifications]="notificationsList"
      (close)="showNotificationsModal = false"
      (refreshed)="loadNotifications()">
    </app-notification-modal>
  `
})
export class NavbarComponent {
  @Input() pageTitle: string = 'Dashboard';
  @Input() pageSubtitle: string = 'Welcome back to FoodLink';
  @Output() toggleSidebar = new EventEmitter<void>();

  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  user = this.authService.getCurrentUser();
  unreadCount$ = this.notificationService.unreadCount$;
  showNotificationsModal: boolean = false;
  notificationsList: NotificationDto[] = [];

  openNotifications() {
    this.loadNotifications();
    this.showNotificationsModal = true;
  }

  loadNotifications() {
    this.notificationService.getNotifications().subscribe(data => {
      this.notificationsList = data;
    });
  }

  logout() {
    this.authService.logout();
  }

  getInitials(name: string): string {
    if (!name) return 'FL';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  getRoleDisplayName(role: string): string {
    switch (role) {
      case 'ROLE_DONOR': return 'Food Donor';
      case 'ROLE_NGO': return 'NGO Partner';
      case 'ROLE_VOLUNTEER': return 'Volunteer';
      case 'ROLE_ADMIN': return 'Administrator';
      default: return 'User';
    }
  }
}
