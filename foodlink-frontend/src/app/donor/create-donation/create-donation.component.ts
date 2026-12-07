import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { DonationService } from '../../services/donation.service';
import { ToastService } from '../../services/toast.service';
import { AuthService } from '../../services/auth.service';
import { CreateDonationRequest, DonationCategory, FoodCondition, FoodType } from '../../models/donation.model';

@Component({
  selector: 'app-create-donation',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'Create Food Donation'" 
          [pageSubtitle]="'Post surplus food for collection by verified charities'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Preset Template Bar for Speedy Demonstrations -->
          <div class="p-3 mb-4 rounded-3 border bg-light d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-magic text-warning fs-5"></i>
              <span class="fw-bold text-sm text-dark">Quick Presets (1-Click Fill):</span>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm btn-outline-success" (click)="applyPreset('biryani')">
                <i class="bi bi-egg-fried me-1"></i> Hot Cooked Meals (40 Servings)
              </button>
              <button type="button" class="btn btn-sm btn-outline-primary" (click)="applyPreset('bakery')">
                <i class="bi bi-basket2 me-1"></i> Bakery Loaves & Croissants
              </button>
              <button type="button" class="btn btn-sm btn-outline-warning text-dark" (click)="applyPreset('fruits')">
                <i class="bi bi-apple me-1"></i> Fresh Fruit Crates
              </button>
            </div>
          </div>

          <div class="glass-card p-4 p-md-5">
            <h4 class="fw-bold text-dark mb-1">Food Donation Details</h4>
            <p class="text-muted mb-4">Please specify accurate quantities and expiry timestamps for safety verification.</p>

            <form (ngSubmit)="onSubmit()">
              <!-- Basic Food Details -->
              <div class="row g-3 mb-3">
                <div class="col-md-8">
                  <label class="form-label">Food Item Name *</label>
                  <input type="text" class="form-control" [(ngModel)]="form.foodName" name="foodName" required placeholder="e.g. Fresh Vegetable Pulav & Dal Fry">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Food Category *</label>
                  <select class="form-select" [(ngModel)]="form.category" name="category" required>
                    <option value="COOKED_MEALS">Cooked Meals</option>
                    <option value="RAW_INGREDIENTS">Raw Ingredients</option>
                    <option value="PACKAGED_FOOD">Packaged Food</option>
                    <option value="BAKERY">Bakery</option>
                    <option value="FRUITS_VEGETABLES">Fruits & Vegetables</option>
                    <option value="BEVERAGES">Beverages</option>
                    <option value="DAIRY">Dairy</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <!-- Types & Quantities -->
              <div class="row g-3 mb-3">
                <div class="col-md-4">
                  <label class="form-label">Food Dietary Type *</label>
                  <select class="form-select" [(ngModel)]="form.foodType" name="foodType" required>
                    <option value="VEGETARIAN">Vegetarian</option>
                    <option value="NON_VEGETARIAN">Non-Vegetarian</option>
                    <option value="VEGAN">Vegan</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label">Quantity *</label>
                  <input type="number" step="0.1" class="form-control" [(ngModel)]="form.quantity" name="quantity" required placeholder="25">
                </div>
                <div class="col-md-2">
                  <label class="form-label">Unit *</label>
                  <select class="form-select" [(ngModel)]="form.quantityUnit" name="quantityUnit" required>
                    <option value="kg">kg</option>
                    <option value="packets">packets</option>
                    <option value="servings">servings</option>
                    <option value="boxes">boxes</option>
                    <option value="liters">liters</option>
                    <option value="trays">trays</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label">People Served (Est.) *</label>
                  <input type="number" class="form-control" [(ngModel)]="form.servingsCount" name="servingsCount" required placeholder="50">
                </div>
              </div>

              <!-- Food Condition & Timestamps -->
              <div class="row g-3 mb-3">
                <div class="col-md-4">
                  <label class="form-label">Food Preservation Condition *</label>
                  <select class="form-select" [(ngModel)]="form.foodCondition" name="foodCondition" required>
                    <option value="FRESH_HOT">Fresh & Hot</option>
                    <option value="CHILLED">Chilled / Refrigerated</option>
                    <option value="PACKAGED_SEALED">Packaged & Sealed</option>
                    <option value="AMBIENT">Room Temperature / Ambient</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Preparation Date & Time *</label>
                  <input type="datetime-local" class="form-control" [(ngModel)]="preparationDateTimeStr" name="preparationDateTime" required>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Best-Before / Expiry Date & Time *</label>
                  <input type="datetime-local" class="form-control" [(ngModel)]="expiryDateTimeStr" name="expiryDateTime" required>
                </div>
              </div>

              <!-- Description -->
              <div class="mb-3">
                <label class="form-label">Food Description</label>
                <textarea class="form-control" rows="2" [(ngModel)]="form.description" name="description" placeholder="Provide food ingredients, packaging containers, or allergens details..."></textarea>
              </div>

              <!-- Pickup Logistics -->
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label">Pickup Address *</label>
                  <input type="text" class="form-control" [(ngModel)]="form.pickupAddress" name="pickupAddress" required placeholder="100 Grand Avenue, Downtown">
                </div>
                <div class="col-md-3">
                  <label class="form-label">Pickup City *</label>
                  <input type="text" class="form-control" [(ngModel)]="form.pickupCity" name="pickupCity" required placeholder="Metropolis">
                </div>
                <div class="col-md-3">
                  <label class="form-label">Preferred Time Window</label>
                  <input type="text" class="form-control" [(ngModel)]="form.pickupTime" name="pickupTime" placeholder="e.g. 2:00 PM - 5:00 PM">
                </div>
              </div>

              <!-- Instructions & Image URL -->
              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <label class="form-label">Pickup Instructions for Volunteer</label>
                  <input type="text" class="form-control" [(ngModel)]="form.instructions" name="instructions" placeholder="e.g. Loading dock 2, ring kitchen bell">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Food Image URL (Optional)</label>
                  <input type="text" class="form-control" [(ngModel)]="form.imageUrl" name="imageUrl" placeholder="https://example.com/image.jpg">
                </div>
              </div>

              <!-- Submit Buttons -->
              <div class="d-flex justify-content-end gap-3 pt-3 border-top">
                <a routerLink="/donor/dashboard" class="btn btn-outline-secondary px-4">Cancel</a>
                <button type="submit" class="btn btn-foodlink px-4 py-2" [disabled]="isSubmitting">
                  <span *ngIf="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                  <i class="bi bi-cloud-arrow-up-fill me-1"></i> Publish Food Donation
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CreateDonationComponent implements OnInit {
  private donationService = inject(DonationService);
  private toastService = inject(ToastService);
  private authService = inject(AuthService);
  private router = inject(Router);

  isSidebarOpen = false;
  isSubmitting = false;

  form: CreateDonationRequest = {
    foodName: '',
    category: 'COOKED_MEALS',
    foodType: 'VEGETARIAN',
    quantity: 20,
    quantityUnit: 'kg',
    servingsCount: 50,
    description: '',
    preparationDateTime: '',
    expiryDateTime: '',
    foodCondition: 'FRESH_HOT',
    pickupAddress: '',
    pickupCity: 'Metropolis',
    pickupDate: 'Today',
    pickupTime: '2:00 PM - 5:00 PM',
    instructions: '',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop'
  };

  preparationDateTimeStr = '';
  expiryDateTimeStr = '';

  ngOnInit() {
    const now = new Date();
    const expiry = new Date(now.getTime() + 12 * 60 * 60 * 1000); // 12 hours from now

    this.preparationDateTimeStr = this.toLocalIso(now);
    this.expiryDateTimeStr = this.toLocalIso(expiry);

    const user = this.authService.getCurrentUser();
    if (user?.organizationName) {
      this.form.pickupAddress = 'Loading Bay 1, ' + user.organizationName;
    }
  }

  applyPreset(type: string) {
    const now = new Date();
    this.preparationDateTimeStr = this.toLocalIso(now);

    if (type === 'biryani') {
      this.form.foodName = 'Special Vegetable Dum Biryani & Mint Raita';
      this.form.category = 'COOKED_MEALS';
      this.form.foodType = 'VEGETARIAN';
      this.form.quantity = 25;
      this.form.quantityUnit = 'kg';
      this.form.servingsCount = 60;
      this.form.description = 'Cooked with basmati rice, seasonal garden veggies, and Indian spices. Packed in 5 large food-grade trays.';
      this.form.foodCondition = 'FRESH_HOT';
      this.form.imageUrl = 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop';
      this.expiryDateTimeStr = this.toLocalIso(new Date(now.getTime() + 10 * 3600 * 1000));
    } else if (type === 'bakery') {
      this.form.foodName = 'Fresh Whole-Wheat Loaves & Butter Croissants';
      this.form.category = 'BAKERY';
      this.form.foodType = 'VEGETARIAN';
      this.form.quantity = 40;
      this.form.quantityUnit = 'packets';
      this.form.servingsCount = 50;
      this.form.description = 'Morning surplus bake. Packed and sealed in hygienic cardboard bakery cartons.';
      this.form.foodCondition = 'AMBIENT';
      this.form.imageUrl = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop';
      this.expiryDateTimeStr = this.toLocalIso(new Date(now.getTime() + 36 * 3600 * 1000));
    } else if (type === 'fruits') {
      this.form.foodName = 'Fresh Apples, Bananas & Orange Crates';
      this.form.category = 'FRUITS_VEGETABLES';
      this.form.foodType = 'VEGAN';
      this.form.quantity = 35;
      this.form.quantityUnit = 'kg';
      this.form.servingsCount = 70;
      this.form.description = 'Organic fruits from buffet breakfast setup, thoroughly sorted and clean.';
      this.form.foodCondition = 'AMBIENT';
      this.form.imageUrl = 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&auto=format&fit=crop';
      this.expiryDateTimeStr = this.toLocalIso(new Date(now.getTime() + 48 * 3600 * 1000));
    }

    this.toastService.info('Applied preset: ' + this.form.foodName);
  }

  onSubmit() {
    if (!this.form.foodName || !this.form.quantity || !this.form.pickupAddress || !this.form.pickupCity) {
      this.toastService.error('Please fill in all required fields.');
      return;
    }

    this.form.preparationDateTime = this.preparationDateTimeStr;
    this.form.expiryDateTime = this.expiryDateTimeStr;

    this.isSubmitting = true;
    this.donationService.createDonation(this.form).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.toastService.success(`Donation '${res.foodName}' created successfully!`);
        this.router.navigate(['/donor/donations']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.toastService.error(err.error?.message || 'Failed to create donation.');
      }
    });
  }

  private toLocalIso(d: Date): string {
    const pad = (n: number) => n < 10 ? '0' + n : n;
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
}
