import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationDto } from '../../models/admin.model';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-notification-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-dialog-box" (click)="$event.stopPropagation()">
        <div class="p-4 border-bottom d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-2">
            <i class="bi bi-bell-fill text-success fs-4"></i>
            <h5 class="m-0 fw-bold">Notifications</h5>
          </div>
          <div class="d-flex gap-2 align-items-center">
            <button class="btn btn-sm btn-outline-secondary" (click)="markAllAsRead()">
              <i class="bi bi-check2-all me-1"></i>Mark all read
            </button>
            <button type="button" class="btn-close" (click)="close.emit()"></button>
          </div>
        </div>

        <div class="p-3" style="max-height: 450px; overflow-y: auto;">
          <div *ngIf="notifications.length === 0" class="text-center py-5 text-muted">
            <i class="bi bi-bell-slash fs-1 d-block mb-2 text-secondary"></i>
            <p class="m-0">No notifications at the moment.</p>
          </div>

          <div *ngFor="let n of notifications" 
               class="p-3 mb-2 rounded-3 border d-flex gap-3 align-items-start transition"
               [ngClass]="n.isRead ? 'bg-white' : 'bg-light border-primary border-opacity-25'"
               style="cursor: pointer;"
               (click)="onNotificationClick(n)">
            <div class="rounded-circle p-2 d-flex align-items-center justify-content-center"
                 [ngClass]="n.isRead ? 'bg-secondary bg-opacity-10 text-secondary' : 'bg-success bg-opacity-10 text-success'"
                 style="width: 38px; height: 38px; flex-shrink: 0;">
              <i class="bi" [ngClass]="getIconForType(n.type)"></i>
            </div>
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="fw-bold text-dark text-sm">{{ n.title }}</span>
                <span class="text-muted" style="font-size: 0.75rem;">{{ formatTime(n.createdAt) }}</span>
              </div>
              <p class="text-secondary text-sm m-0">{{ n.message }}</p>
            </div>
            <span *ngIf="!n.isRead" class="badge bg-success rounded-pill" style="width: 8px; height: 8px; padding: 0;"></span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NotificationModalComponent {
  @Input() notifications: NotificationDto[] = [];
  @Output() close = new EventEmitter<void>();
  @Output() refreshed = new EventEmitter<void>();

  private notificationService = inject(NotificationService);
  private router = inject(Router);

  markAllAsRead() {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.notifications.forEach(n => n.isRead = true);
      this.refreshed.emit();
    });
  }

  onNotificationClick(n: NotificationDto) {
    if (!n.isRead) {
      this.notificationService.markAsRead(n.id).subscribe();
      n.isRead = true;
    }
    if (n.link) {
      this.close.emit();
      this.router.navigate([n.link]);
    }
  }

  getIconForType(type: string): string {
    switch (type) {
      case 'DONATION_CREATED': return 'bi-box-seam';
      case 'REQUEST_RECEIVED': return 'bi-inbox';
      case 'REQUEST_ACCEPTED': return 'bi-check2-circle';
      case 'REQUEST_REJECTED': return 'bi-x-circle';
      case 'PICKUP_ASSIGNED': return 'bi-truck';
      case 'PICKUP_STATUS_UPDATED': return 'bi-arrow-repeat';
      case 'DONATION_COMPLETED': return 'bi-trophy';
      case 'DONATION_EXPIRED': return 'bi-clock-history';
      default: return 'bi-info-circle';
    }
  }

  formatTime(dateStr: string): string {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateStr;
    }
  }
}
