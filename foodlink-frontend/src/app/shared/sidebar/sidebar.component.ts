import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="app-sidebar" [class.show-mobile]="isMobileOpen">
      <!-- Brand Logo -->
      <div class="px-4 py-4 d-flex align-items-center gap-2 border-bottom border-secondary border-opacity-25">
        <div class="rounded-circle bg-success text-white d-flex align-items-center justify-content-center"
             style="width: 40px; height: 40px; background: linear-gradient(135deg, #10b981, #059669);">
          <i class="bi bi-heart-fill fs-5"></i>
        </div>
        <div>
          <h4 class="m-0 text-white fw-bold tracking-tight" style="font-family: var(--font-heading);">FoodLink</h4>
          <span class="badge bg-success bg-opacity-25 text-success border border-success border-opacity-25" style="font-size: 0.65rem;">
            {{ getRoleBadge() }}
          </span>
        </div>
      </div>

      <!-- User Org Snippet -->
      <div class="p-3 mx-3 my-3 rounded-3" style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06);">
        <div class="d-flex align-items-center gap-2">
          <i class="bi bi-person-circle fs-4 text-success"></i>
          <div class="overflow-hidden">
            <div class="text-white fw-bold text-sm text-truncate">{{ user?.fullName }}</div>
            <div class="text-muted text-xs text-truncate">{{ user?.organizationName || user?.email }}</div>
          </div>
        </div>
      </div>

      <!-- Navigation Links -->
      <div class="flex-grow-1 overflow-auto py-2">
        <!-- DONOR NAV -->
        <ng-container *ngIf="user?.role === 'ROLE_DONOR'">
          <div class="px-4 text-uppercase text-xs fw-bold text-muted mb-2">Donor Management</div>
          <a routerLink="/donor/dashboard" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-grid-1x2-fill"></i>
            <span>Dashboard</span>
          </a>
          <a routerLink="/donor/create" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-plus-circle-fill"></i>
            <span>Create Donation</span>
          </a>
          <a routerLink="/donor/donations" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-card-checklist"></i>
            <span>My Donations</span>
          </a>
          <a routerLink="/donor/requests" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-inbox-fill"></i>
            <span>NGO Requests</span>
          </a>
        </ng-container>

        <!-- NGO NAV -->
        <ng-container *ngIf="user?.role === 'ROLE_NGO'">
          <div class="px-4 text-uppercase text-xs fw-bold text-muted mb-2">NGO Food Bank</div>
          <a routerLink="/ngo/dashboard" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-grid-1x2-fill"></i>
            <span>Dashboard</span>
          </a>
          <a routerLink="/ngo/browse" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-search"></i>
            <span>Browse Surplus Food</span>
          </a>
          <a routerLink="/ngo/recommendations" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-stars text-warning"></i>
            <span>AI Smart Matches</span>
            <span class="badge bg-warning text-dark ms-auto" style="font-size: 0.65rem;">AI</span>
          </a>
          <a routerLink="/ngo/requests" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-send-fill"></i>
            <span>My Food Requests</span>
          </a>
          <a routerLink="/ngo/received" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-box2-heart-fill"></i>
            <span>Received & Deliveries</span>
          </a>
        </ng-container>

        <!-- VOLUNTEER NAV -->
        <ng-container *ngIf="user?.role === 'ROLE_VOLUNTEER'">
          <div class="px-4 text-uppercase text-xs fw-bold text-muted mb-2">Volunteer Portal</div>
          <a routerLink="/volunteer/dashboard" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-grid-1x2-fill"></i>
            <span>Dashboard</span>
          </a>
          <a routerLink="/volunteer/tasks" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-truck"></i>
            <span>Pickup & Deliveries</span>
          </a>
        </ng-container>

        <!-- ADMIN NAV -->
        <ng-container *ngIf="user?.role === 'ROLE_ADMIN'">
          <div class="px-4 text-uppercase text-xs fw-bold text-muted mb-2">System Admin</div>
          <a routerLink="/admin/dashboard" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-speedometer2"></i>
            <span>Analytics & KPIs</span>
          </a>
          <a routerLink="/admin/users" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-people-fill"></i>
            <span>User Management</span>
          </a>
          <a routerLink="/admin/ngos" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-shield-check"></i>
            <span>NGO Verification</span>
          </a>
          <a routerLink="/admin/donations" routerLinkActive="active" class="sidebar-nav-item">
            <i class="bi bi-box-seam-fill"></i>
            <span>All Food Donations</span>
          </a>
        </ng-container>

        <div class="px-4 text-uppercase text-xs fw-bold text-muted mt-4 mb-2">General</div>
        <a routerLink="/" class="sidebar-nav-item">
          <i class="bi bi-house-door-fill"></i>
          <span>Landing Page</span>
        </a>
      </div>

      <!-- Footer Info -->
      <div class="p-3 border-top border-secondary border-opacity-25 text-center text-muted" style="font-size: 0.75rem;">
        FoodLink Platform &copy; 2026
      </div>
    </aside>
  `
})
export class SidebarComponent {
  @Input() isMobileOpen: boolean = false;
  private authService = inject(AuthService);
  user = this.authService.getCurrentUser();

  getRoleBadge(): string {
    switch (this.user?.role) {
      case 'ROLE_DONOR': return 'DONOR';
      case 'ROLE_NGO': return 'NGO';
      case 'ROLE_VOLUNTEER': return 'VOLUNTEER';
      case 'ROLE_ADMIN': return 'ADMINISTRATOR';
      default: return 'GUEST';
    }
  }
}
