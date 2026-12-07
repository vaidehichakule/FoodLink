import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  // Public Routes
  {
    path: '',
    loadComponent: () => import('./landing/landing-page.component').then(m => m.LandingPageComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register.component').then(m => m.RegisterComponent)
  },

  // Donor Routes
  {
    path: 'donor/dashboard',
    loadComponent: () => import('./donor/donor-dashboard/donor-dashboard.component').then(m => m.DonorDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_DONOR' }
  },
  {
    path: 'donor/create',
    loadComponent: () => import('./donor/create-donation/create-donation.component').then(m => m.CreateDonationComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_DONOR' }
  },
  {
    path: 'donor/donations',
    loadComponent: () => import('./donor/my-donations/my-donations.component').then(m => m.MyDonationsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_DONOR' }
  },
  {
    path: 'donor/requests',
    loadComponent: () => import('./donor/donor-requests/donor-requests.component').then(m => m.DonorRequestsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_DONOR' }
  },

  // NGO Routes
  {
    path: 'ngo/dashboard',
    loadComponent: () => import('./ngo/ngo-dashboard/ngo-dashboard.component').then(m => m.NgoDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_NGO' }
  },
  {
    path: 'ngo/browse',
    loadComponent: () => import('./ngo/browse-food/browse-food.component').then(m => m.BrowseFoodComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_NGO' }
  },
  {
    path: 'ngo/recommendations',
    loadComponent: () => import('./ngo/recommendations/ngo-recommendations.component').then(m => m.NgoRecommendationsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_NGO' }
  },
  {
    path: 'ngo/requests',
    loadComponent: () => import('./ngo/my-requests/my-requests.component').then(m => m.MyRequestsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_NGO' }
  },
  {
    path: 'ngo/received',
    loadComponent: () => import('./ngo/received-donations/received-donations.component').then(m => m.ReceivedDonationsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_NGO' }
  },

  // Volunteer Routes
  {
    path: 'volunteer/dashboard',
    loadComponent: () => import('./volunteer/volunteer-dashboard/volunteer-dashboard.component').then(m => m.VolunteerDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_VOLUNTEER' }
  },
  {
    path: 'volunteer/tasks',
    loadComponent: () => import('./volunteer/volunteer-tasks/volunteer-tasks.component').then(m => m.VolunteerTasksComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_VOLUNTEER' }
  },

  // Admin Routes
  {
    path: 'admin/dashboard',
    loadComponent: () => import('./admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'admin/users',
    loadComponent: () => import('./admin/admin-users/admin-users.component').then(m => m.AdminUsersComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'admin/ngos',
    loadComponent: () => import('./admin/admin-ngo-verification/admin-ngo-verification.component').then(m => m.AdminNgoVerificationComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },
  {
    path: 'admin/donations',
    loadComponent: () => import('./admin/admin-donations/admin-donations.component').then(m => m.AdminDonationsComponent),
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' }
  },

  // Fallback
  {
    path: '**',
    redirectTo: ''
  }
];
