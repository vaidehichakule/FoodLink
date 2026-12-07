import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AdminService } from '../../services/admin.service';
import { AdminDashboardStatsDto } from '../../models/admin.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'System Administration & Analytics'" 
          [pageSubtitle]="'Real-time overview of food redistribution impact and platform performance'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Summary Metrics Cards -->
          <div class="row g-3 mb-4">
            <div class="col-sm-6 col-xl-3">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Total Platform Users</div>
                  <h3 class="fw-bold m-0 mt-1">{{ stats?.totalUsers || 0 }}</h3>
                  <small class="text-muted text-xs">{{ stats?.totalDonors }} Donors &bull; {{ stats?.totalNgos }} NGOs &bull; {{ stats?.totalVolunteers }} Vols</small>
                </div>
                <div class="stat-icon bg-primary bg-opacity-10 text-primary">
                  <i class="bi bi-people-fill"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-3">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Food Redistributed</div>
                  <h3 class="fw-bold m-0 mt-1 text-success">{{ stats?.totalQuantityRedistributed || 0 }} <span class="fs-6">kg</span></h3>
                  <small class="text-muted text-xs">Prevented from waste</small>
                </div>
                <div class="stat-icon bg-success bg-opacity-10 text-success">
                  <i class="bi bi-recycle"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-3">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">People Fed / Servings</div>
                  <h3 class="fw-bold m-0 mt-1 text-warning">{{ stats?.totalPeopleServed || 0 }}</h3>
                  <small class="text-muted text-xs">Direct community impact</small>
                </div>
                <div class="stat-icon bg-warning bg-opacity-10 text-warning">
                  <i class="bi bi-heart-pulse-fill"></i>
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-3">
              <div class="stat-card">
                <div>
                  <div class="text-muted text-xs text-uppercase fw-bold">Completed Donations</div>
                  <h3 class="fw-bold m-0 mt-1 text-info">{{ stats?.completedDonations || 0 }}</h3>
                  <small class="text-muted text-xs">Out of {{ stats?.totalDonations }} total</small>
                </div>
                <div class="stat-icon bg-info bg-opacity-10 text-info">
                  <i class="bi bi-award-fill"></i>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Navigation Cards -->
          <div class="row g-3 mb-4">
            <div class="col-md-4">
              <a routerLink="/admin/users" class="glass-card p-3 d-flex align-items-center gap-3 text-decoration-none text-dark">
                <div class="rounded-circle bg-primary bg-opacity-10 text-primary p-3 fs-4"><i class="bi bi-people"></i></div>
                <div>
                  <h6 class="fw-bold m-0">User Management</h6>
                  <small class="text-muted">Manage accounts, activate or deactivate</small>
                </div>
              </a>
            </div>
            <div class="col-md-4">
              <a routerLink="/admin/ngos" class="glass-card p-3 d-flex align-items-center gap-3 text-decoration-none text-dark">
                <div class="rounded-circle bg-success bg-opacity-10 text-success p-3 fs-4"><i class="bi bi-shield-check"></i></div>
                <div>
                  <h6 class="fw-bold m-0">NGO Verifications</h6>
                  <small class="text-muted">Review charity certificates & approve</small>
                </div>
              </a>
            </div>
            <div class="col-md-4">
              <a routerLink="/admin/donations" class="glass-card p-3 d-flex align-items-center gap-3 text-decoration-none text-dark">
                <div class="rounded-circle bg-danger bg-opacity-10 text-danger p-3 fs-4"><i class="bi bi-box-seam"></i></div>
                <div>
                  <h6 class="fw-bold m-0">All Food Listings</h6>
                  <small class="text-muted">Audit listings & remove inappropriate items</small>
                </div>
              </a>
            </div>
          </div>

          <!-- Charts Row -->
          <div class="row g-4 mb-4">
            <!-- Food Category Doughnut Chart -->
            <div class="col-lg-5">
              <div class="glass-card p-4 h-100">
                <h5 class="fw-bold text-dark mb-1">Donations by Category</h5>
                <small class="text-muted d-block mb-3">Breakdown of surplus foods saved</small>
                <div style="position: relative; height: 260px;">
                  <canvas #categoryChartCanvas></canvas>
                </div>
              </div>
            </div>

            <!-- Donation Status Bar Chart -->
            <div class="col-lg-7">
              <div class="glass-card p-4 h-100">
                <h5 class="fw-bold text-dark mb-1">Donation Lifecycle Status Distribution</h5>
                <small class="text-muted d-block mb-3">Current real-time operational status</small>
                <div style="position: relative; height: 260px;">
                  <canvas #statusChartCanvas></canvas>
                </div>
              </div>
            </div>
          </div>

          <!-- Monthly Trend Line Chart -->
          <div class="glass-card p-4 mb-4">
            <h5 class="fw-bold text-dark mb-1">Monthly Donation Redistribution Trend</h5>
            <small class="text-muted d-block mb-3">Volume of surplus donations logged over time</small>
            <div style="position: relative; height: 250px;">
              <canvas #trendChartCanvas></canvas>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('categoryChartCanvas') categoryChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('statusChartCanvas') statusChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('trendChartCanvas') trendChartRef!: ElementRef<HTMLCanvasElement>;

  private adminService = inject(AdminService);

  isSidebarOpen = false;
  stats: AdminDashboardStatsDto | null = null;

  private categoryChart: Chart | null = null;
  private statusChart: Chart | null = null;
  private trendChart: Chart | null = null;

  ngOnInit() {
    this.adminService.getReports().subscribe({
      next: (data) => {
        this.stats = data;
        this.renderCharts();
      },
      error: () => {}
    });
  }

  ngAfterViewInit() {
    if (this.stats) {
      this.renderCharts();
    }
  }

  renderCharts() {
    if (!this.stats || !this.categoryChartRef || !this.statusChartRef || !this.trendChartRef) return;

    // 1. Category Chart
    if (this.categoryChart) this.categoryChart.destroy();
    const catLabels = Object.keys(this.stats.categoryBreakdown || {});
    const catData = Object.values(this.stats.categoryBreakdown || {});

    this.categoryChart = new Chart(this.categoryChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: catLabels.length ? catLabels : ['Cooked Meals', 'Bakery', 'Fruits/Veg'],
        datasets: [{
          data: catData.length ? catData : [4, 1, 1],
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#64748b']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });

    // 2. Status Chart
    if (this.statusChart) this.statusChart.destroy();
    const statusLabels = Object.keys(this.stats.statusBreakdown || {});
    const statusData = Object.values(this.stats.statusBreakdown || {});

    this.statusChart = new Chart(this.statusChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: statusLabels.length ? statusLabels : ['AVAILABLE', 'REQUESTED', 'PICKUP_SCHEDULED', 'COMPLETED', 'EXPIRED'],
        datasets: [{
          label: 'Count',
          data: statusData.length ? statusData : [2, 1, 1, 1, 1],
          backgroundColor: '#059669',
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } }
      }
    });

    // 3. Trend Chart
    if (this.trendChart) this.trendChart.destroy();
    const trendLabels = Object.keys(this.stats.monthlyTrend || {});
    const trendData = Object.values(this.stats.monthlyTrend || {});

    this.trendChart = new Chart(this.trendChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: trendLabels.length ? trendLabels : ['Sep 2026', 'Oct 2026'],
        datasets: [{
          label: 'Total Donations',
          data: trendData.length ? trendData : [2, 6],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }
}
