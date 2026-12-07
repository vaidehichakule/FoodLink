import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { RecommendationService } from '../../services/recommendation.service';
import { RequestService } from '../../services/request.service';
import { ToastService } from '../../services/toast.service';
import { NgoRequirementDto, RecommendationDto } from '../../models/recommendation.model';
import { DonationDto } from '../../models/donation.model';

@Component({
  selector: 'app-ngo-recommendations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-dashboard-wrapper">
      <app-sidebar [isMobileOpen]="isSidebarOpen"></app-sidebar>
      <div class="app-main-content">
        <app-navbar 
          [pageTitle]="'AI Smart Food Donation Recommendations'" 
          [pageSubtitle]="'Intelligent compatibility scoring and urgent surplus food rescue prioritization'"
          (toggleSidebar)="isSidebarOpen = !isSidebarOpen">
        </app-navbar>

        <div class="dashboard-body">
          <!-- Hero AI Intelligence Banner -->
          <div class="glass-panel p-4 mb-4 position-relative overflow-hidden border-0 shadow-sm"
               style="background: linear-gradient(135deg, #064e3b 0%, #065f46 50%, #0f766e 100%); color: #ffffff;">
            <div class="position-absolute end-0 top-0 bottom-0 opacity-10 d-none d-lg-flex align-items-center pe-4 pointer-events-none">
              <i class="bi bi-cpu-fill" style="font-size: 15rem;"></i>
            </div>
            <div class="position-relative z-1" style="max-width: 820px;">
              <div class="d-flex align-items-center gap-2 mb-2">
                <span class="badge bg-warning text-dark px-3 py-1 rounded-pill fw-bold text-xs">
                  <i class="bi bi-stars me-1"></i> AI MATCHING ENGINE ACTIVE
                </span>
                <span class="text-white-50 text-xs">Multi-Factor Optimization Algorithm</span>
              </div>
              <h3 class="fw-bold text-white mb-2" style="font-family: var(--font-heading);">
                Smart Food Rescue Recommendations
              </h3>
              <p class="text-light opacity-90 text-sm mb-3">
                Our AI analyzes active commercial food donations in real-time, cross-referencing your target meal servings, dietary requirements, location, and critical expiry time windows to prioritize high-urgency surplus food and eliminate food wastage.
              </p>
              <div class="d-flex flex-wrap gap-3 text-xs">
                <div class="d-flex align-items-center gap-2 bg-black bg-opacity-25 px-3 py-2 rounded-3 border border-white border-opacity-10">
                  <i class="bi bi-shield-check text-warning fs-6"></i>
                  <span>Category & Diet Compatibility</span>
                </div>
                <div class="d-flex align-items-center gap-2 bg-black bg-opacity-25 px-3 py-2 rounded-3 border border-white border-opacity-10">
                  <i class="bi bi-people text-warning fs-6"></i>
                  <span>Servings & Capacity Fit</span>
                </div>
                <div class="d-flex align-items-center gap-2 bg-black bg-opacity-25 px-3 py-2 rounded-3 border border-white border-opacity-10">
                  <i class="bi bi-hourglass-split text-warning fs-6"></i>
                  <span>Urgent Expiry Prioritization</span>
                </div>
                <div class="d-flex align-items-center gap-2 bg-black bg-opacity-25 px-3 py-2 rounded-3 border border-white border-opacity-10">
                  <i class="bi bi-geo-alt text-warning fs-6"></i>
                  <span>Hyper-Local Proximity</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Interactive NGO Requirements & Filter Toolbar -->
          <div class="glass-card p-4 mb-4">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 border-bottom mb-3">
              <div class="d-flex align-items-center gap-2">
                <i class="bi bi-sliders2-vertical text-success fs-5"></i>
                <h5 class="fw-bold m-0 text-dark">Active NGO Distribution Criteria</h5>
                <span class="badge bg-light text-secondary border text-xs">Tailor recommendations on-the-fly</span>
              </div>
              <div class="d-flex gap-2">
                <button class="btn btn-outline-secondary btn-sm" (click)="resetFilters()">
                  <i class="bi bi-arrow-counterclockwise me-1"></i> Reset
                </button>
                <button class="btn btn-outline-success btn-sm" (click)="savePreferences()" [disabled]="isSavingReq">
                  <i class="bi bi-bookmark-check-fill me-1"></i> {{ isSavingReq ? 'Saving...' : 'Save As Default' }}
                </button>
              </div>
            </div>

            <div class="row g-3">
              <!-- Target Servings -->
              <div class="col-md-3">
                <label class="form-label text-xs fw-bold text-uppercase text-muted">Target Servings Needed</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0"><i class="bi bi-people-fill text-muted"></i></span>
                  <input type="number" min="5" max="500" step="5" class="form-control" [(ngModel)]="requirement.targetServings" (change)="onRequirementChange()">
                  <span class="input-group-text bg-light border-start-0 text-xs">people</span>
                </div>
              </div>

              <!-- Urgency Level -->
              <div class="col-md-3">
                <label class="form-label text-xs fw-bold text-uppercase text-muted">Urgency / Program Timing</label>
                <select class="form-select" [(ngModel)]="requirement.urgencyLevel" (change)="onRequirementChange()">
                  <option value="CRITICAL">Critical (Immediate Soup Kitchen Tonight)</option>
                  <option value="HIGH">High (Next 4-8 Hours Distribution)</option>
                  <option value="NORMAL">Normal (Flexible Scheduled Feeding)</option>
                </select>
              </div>

              <!-- Dietary Preference -->
              <div class="col-md-3">
                <label class="form-label text-xs fw-bold text-uppercase text-muted">Dietary Preference</label>
                <select class="form-select" [(ngModel)]="requirement.preferredFoodType" (change)="onRequirementChange()">
                  <option value="ANY">Any Food Type</option>
                  <option value="VEGETARIAN">Vegetarian Only</option>
                  <option value="VEGAN">Strictly Vegan</option>
                  <option value="NON_VEGETARIAN">Non-Vegetarian</option>
                </select>
              </div>

              <!-- Serving City -->
              <div class="col-md-3">
                <label class="form-label text-xs fw-bold text-uppercase text-muted">Operating City / Area</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0"><i class="bi bi-geo-alt-fill text-muted"></i></span>
                  <input type="text" class="form-control" placeholder="e.g. Metropolis" [(ngModel)]="requirement.servingCity" (input)="onRequirementChange()">
                </div>
              </div>
            </div>

            <!-- Categories Chips -->
            <div class="mt-3 pt-3 border-top d-flex flex-wrap align-items-center gap-2">
              <span class="text-xs fw-bold text-uppercase text-muted me-2">Preferred Categories:</span>
              <button *ngFor="let cat of allCategories" type="button" 
                      class="btn btn-sm rounded-pill transition"
                      [ngClass]="isCategorySelected(cat.value) ? 'btn-success text-white' : 'btn-outline-secondary'"
                      (click)="toggleCategory(cat.value)">
                <i [class]="cat.icon" class="me-1"></i> {{ cat.label }}
              </button>

              <div class="ms-auto form-check form-switch d-flex align-items-center gap-2 mt-2 mt-md-0">
                <input class="form-check-input" type="checkbox" id="urgentOnlySwitch" [(ngModel)]="urgentOnly" (change)="loadRecommendations()">
                <label class="form-check-label text-xs fw-bold text-danger" for="urgentOnlySwitch">
                  <i class="bi bi-fire me-1"></i> Urgent Rescue Only (Expiring Soon)
                </label>
              </div>
            </div>
          </div>

          <!-- Recommendations Status Bar -->
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3">
            <div>
              <h5 class="fw-bold m-0 text-dark">
                Matched Surplus Donations
                <span class="badge bg-success bg-opacity-10 text-success ms-2 fs-6 fw-normal">
                  {{ recommendations.length }} donations analyzed
                </span>
              </h5>
              <small class="text-muted">Ranked by AI compatibility score & food wastage prevention urgency</small>
            </div>

            <div class="d-flex align-items-center gap-2 mt-2 mt-sm-0">
              <span class="text-xs text-muted">Min Match Score:</span>
              <select class="form-select form-select-sm" style="width: 140px;" [(ngModel)]="minScoreFilter" (change)="loadRecommendations()">
                <option [ngValue]="null">All Scores</option>
                <option [ngValue]="60">60% & Above</option>
                <option [ngValue]="75">75% & Above</option>
                <option [ngValue]="85">85% (Top Tier)</option>
              </select>
            </div>
          </div>

          <!-- Loading State -->
          <div *ngIf="isLoading" class="text-center py-5">
            <div class="spinner-border text-success" role="status">
              <span class="visually-hidden">Calculating AI recommendations...</span>
            </div>
            <p class="text-muted mt-2 text-sm">Evaluating active food donations & compatibility scores...</p>
          </div>

          <!-- Recommendations Grid -->
          <div *ngIf="!isLoading" class="row g-4">
            <div *ngFor="let rec of recommendations; let i = index" class="col-lg-6 col-xxl-6">
              <div class="glass-card h-100 overflow-hidden d-flex flex-column border"
                   [ngClass]="{
                     'border-success border-2 shadow': rec.compatibilityScore >= 90,
                     'border-warning': rec.estimatedImpact.isUrgent
                   }">
                
                <!-- Card Header with Score and Badge -->
                <div class="p-3 border-bottom d-flex align-items-center justify-content-between"
                     [ngStyle]="{'background': getTierBackground(rec.matchTier)}">
                  <div class="d-flex align-items-center gap-3">
                    <!-- Circular Score Gauge -->
                    <div class="rounded-circle d-flex flex-column align-items-center justify-content-center text-white shadow-sm"
                         [ngClass]="getScoreBadgeClass(rec.compatibilityScore)"
                         style="width: 58px; height: 58px; flex-shrink: 0;">
                      <span class="fw-bold fs-5 lh-1">{{ rec.compatibilityScore }}%</span>
                      <small style="font-size: 0.6rem; text-transform: uppercase;">MATCH</small>
                    </div>

                    <div>
                      <div class="d-flex align-items-center gap-2">
                        <span class="badge" [ngClass]="getTierBadgeClass(rec.matchTier)">
                          {{ rec.matchTier }} MATCH
                        </span>
                        <span *ngIf="rec.estimatedImpact.isUrgent" class="badge bg-danger text-white animate-pulse">
                          <i class="bi bi-fire me-1"></i> URGENT RESCUE
                        </span>
                      </div>
                      <h5 class="fw-bold text-dark m-0 mt-1">{{ rec.donation.foodName }}</h5>
                    </div>
                  </div>

                  <span class="badge bg-white text-dark border shadow-sm">
                    #{{ i + 1 }} Top Pick
                  </span>
                </div>

                <div class="p-3 flex-grow-1 d-flex flex-column justify-content-between">
                  <div>
                    <!-- Donor & Location -->
                    <div class="d-flex justify-content-between align-items-center text-xs text-muted mb-3">
                      <div>
                        <i class="bi bi-shop text-success me-1"></i>
                        <strong class="text-dark">{{ rec.donation.donorOrganization }}</strong>
                        <span class="ms-1">&bull; {{ rec.donation.pickupCity }}</span>
                      </div>
                      <div class="text-danger fw-semibold">
                        <i class="bi bi-hourglass-split me-1"></i>
                        Expires in {{ rec.estimatedImpact.hoursToExpiry }} hrs
                      </div>
                    </div>

                    <!-- AI Explainability Callout Box -->
                    <div class="p-3 rounded-3 mb-3" style="background: rgba(16, 185, 129, 0.06); border: 1px solid rgba(16, 185, 129, 0.2);">
                      <div class="d-flex align-items-center gap-2 mb-1">
                        <i class="bi bi-stars text-success"></i>
                        <strong class="text-success text-xs text-uppercase">Why This Is Recommended:</strong>
                      </div>
                      <p class="text-dark text-xs m-0 lh-base">
                        {{ rec.recommendationReason }}
                      </p>
                    </div>

                    <!-- Score Breakdown Dimensions -->
                    <div class="bg-light p-3 rounded-3 border mb-3">
                      <div class="text-xs fw-bold text-uppercase text-muted mb-2">Compatibility Dimensions</div>
                      <div class="row g-2">
                        <div class="col-6">
                          <div class="d-flex justify-content-between text-xs mb-1">
                            <span>Category & Diet:</span>
                            <strong>{{ rec.scoreBreakdown.categoryMatch }}%</strong>
                          </div>
                          <div class="progress" style="height: 6px;">
                            <div class="progress-bar bg-success" [style.width.%]="rec.scoreBreakdown.categoryMatch"></div>
                          </div>
                        </div>

                        <div class="col-6">
                          <div class="d-flex justify-content-between text-xs mb-1">
                            <span>Servings Fit:</span>
                            <strong>{{ rec.scoreBreakdown.quantityFit }}%</strong>
                          </div>
                          <div class="progress" style="height: 6px;">
                            <div class="progress-bar bg-primary" [style.width.%]="rec.scoreBreakdown.quantityFit"></div>
                          </div>
                        </div>

                        <div class="col-6">
                          <div class="d-flex justify-content-between text-xs mb-1">
                            <span>Urgency & Expiry:</span>
                            <strong [class.text-danger]="rec.scoreBreakdown.urgencyRisk >= 90">{{ rec.scoreBreakdown.urgencyRisk }}%</strong>
                          </div>
                          <div class="progress" style="height: 6px;">
                            <div class="progress-bar" [ngClass]="rec.scoreBreakdown.urgencyRisk >= 90 ? 'bg-danger' : 'bg-warning'" [style.width.%]="rec.scoreBreakdown.urgencyRisk"></div>
                          </div>
                        </div>

                        <div class="col-6">
                          <div class="d-flex justify-content-between text-xs mb-1">
                            <span>Location Proximity:</span>
                            <strong>{{ rec.scoreBreakdown.locationProximity }}%</strong>
                          </div>
                          <div class="progress" style="height: 6px;">
                            <div class="progress-bar bg-info" [style.width.%]="rec.scoreBreakdown.locationProximity"></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Key Strengths Tag Cloud -->
                    <div class="d-flex flex-wrap gap-1 mb-3">
                      <span *ngFor="let s of rec.keyStrengths" class="badge bg-light text-dark border text-xs">
                        <i class="bi bi-check2 text-success me-1"></i> {{ s }}
                      </span>
                    </div>

                    <!-- Environmental & Social Impact Summary -->
                    <div class="p-2 rounded-3 bg-success bg-opacity-10 border border-success border-opacity-25 mb-3 text-xs d-flex justify-content-around text-center">
                      <div>
                        <span class="text-muted d-block">Meals Provided</span>
                        <strong class="text-success fs-6">{{ rec.estimatedImpact.mealsProvided }}</strong>
                      </div>
                      <div class="border-start border-end px-3">
                        <span class="text-muted d-block">Food Saved</span>
                        <strong class="text-success fs-6">{{ rec.estimatedImpact.foodWastePreventedKg }} kg</strong>
                      </div>
                      <div>
                        <span class="text-muted d-block">CO2e Offset</span>
                        <strong class="text-success fs-6">~{{ rec.estimatedImpact.co2eSavedKg }} kg</strong>
                      </div>
                    </div>
                  </div>

                  <!-- Action Row -->
                  <div class="pt-3 border-top d-flex gap-2 align-items-center">
                    <button class="btn btn-foodlink flex-grow-1 py-2" (click)="openRequestModal(rec)">
                      <i class="bi bi-send-fill me-1"></i> Request Recommended Food
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Empty State -->
            <div *ngIf="recommendations.length === 0" class="col-12 text-center py-5 text-muted">
              <i class="bi bi-search fs-1 d-block mb-3 text-secondary"></i>
              <h4>No Matching Donations Found</h4>
              <p>Try lowering the minimum score or adjusting your preferred categories or dietary filter.</p>
              <button class="btn btn-outline-success" (click)="resetFilters()">
                <i class="bi bi-arrow-counterclockwise me-1"></i> Reset All Filters
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Request Modal Dialog Pre-filled by AI -->
    <div class="modal-overlay" *ngIf="selectedRec" (click)="selectedRec = null">
      <div class="modal-dialog-box" (click)="$event.stopPropagation()">
        <div class="p-4 border-bottom d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-2">
            <div class="rounded-circle bg-success text-white d-flex align-items-center justify-content-center" style="width: 36px; height: 36px;">
              <i class="bi bi-stars"></i>
            </div>
            <div>
              <h5 class="m-0 fw-bold">Request AI-Recommended Food</h5>
              <small class="text-success">{{ selectedRec.compatibilityScore }}% Compatibility Match</small>
            </div>
          </div>
          <button type="button" class="btn-close" (click)="selectedRec = null"></button>
        </div>

        <div class="p-4">
          <div class="p-3 bg-light rounded-3 border mb-3">
            <div class="d-flex justify-content-between">
              <h5 class="fw-bold text-dark m-0">{{ selectedRec.donation.foodName }}</h5>
              <span class="badge bg-success">{{ selectedRec.donation.quantity }} {{ selectedRec.donation.quantityUnit }} Available</span>
            </div>
            <div class="text-xs text-muted mt-1">
              Donor: {{ selectedRec.donation.donorOrganization }} &bull; {{ selectedRec.donation.pickupAddress }}, {{ selectedRec.donation.pickupCity }}
            </div>
          </div>

          <form (ngSubmit)="submitRequest()">
            <div class="mb-3">
              <label class="form-label text-sm fw-bold">
                Requested Quantity (in {{ selectedRec.donation.quantityUnit }}) *
                <span class="badge bg-info-subtle text-info ms-2 fw-normal">AI suggested optimal batch</span>
              </label>
              <input type="number" step="0.5" min="1" [max]="selectedRec.donation.quantity" class="form-control" [(ngModel)]="requestedQuantity" name="requestedQuantity" required>
              <small class="text-muted">Calculated to provide meals for your {{ requirement.targetServings }} target beneficiaries.</small>
            </div>

            <div class="mb-4">
              <label class="form-label text-sm fw-bold">
                Personalized Message to Donor *
                <span class="badge bg-success-subtle text-success ms-2 fw-normal">AI Drafted</span>
              </label>
              <textarea class="form-control text-sm" rows="4" [(ngModel)]="requestMessage" name="requestMessage" required></textarea>
            </div>

            <div class="d-flex justify-content-end gap-2 border-top pt-3">
              <button type="button" class="btn btn-outline-secondary" (click)="selectedRec = null">Cancel</button>
              <button type="submit" class="btn btn-foodlink" [disabled]="isSubmitting">
                <span *ngIf="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                <i class="bi bi-check2-circle me-1"></i> Send Food Request
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class NgoRecommendationsComponent implements OnInit {
  private recommendationService = inject(RecommendationService);
  private requestService = inject(RequestService);
  private toastService = inject(ToastService);

  isSidebarOpen = false;
  isLoading = true;
  isSavingReq = false;
  isSubmitting = false;

  recommendations: RecommendationDto[] = [];
  selectedRec: RecommendationDto | null = null;
  requestedQuantity = 0;
  requestMessage = '';

  urgentOnly = false;
  minScoreFilter: number | null = null;

  requirement: NgoRequirementDto = {
    preferredCategories: ['COOKED_MEALS', 'BAKERY', 'FRUITS_VEGETABLES'],
    preferredFoodType: 'ANY',
    targetServings: 50,
    servingCity: 'Metropolis',
    servingArea: 'Downtown',
    urgencyLevel: 'HIGH',
    maxDistanceKm: 15
  };

  allCategories = [
    { value: 'COOKED_MEALS', label: 'Cooked Meals', icon: 'bi-cup-hot' },
    { value: 'BAKERY', label: 'Bakery', icon: 'bi-bread-slice' },
    { value: 'FRUITS_VEGETABLES', label: 'Fruits & Veg', icon: 'bi-apple' },
    { value: 'PACKAGED_FOOD', label: 'Packaged Food', icon: 'bi-box-seam' },
    { value: 'DAIRY', label: 'Dairy', icon: 'bi-droplet' },
    { value: 'RAW_INGREDIENTS', label: 'Raw Ingredients', icon: 'bi-egg' }
  ];

  ngOnInit() {
    this.loadSavedRequirement();
  }

  loadSavedRequirement() {
    this.recommendationService.getRequirement().subscribe({
      next: (req) => {
        if (req) {
          this.requirement = req;
          if (!this.requirement.preferredCategories || this.requirement.preferredCategories.length === 0) {
            this.requirement.preferredCategories = ['COOKED_MEALS', 'BAKERY', 'FRUITS_VEGETABLES'];
          }
        }
        this.loadRecommendations();
      },
      error: () => {
        this.loadRecommendations();
      }
    });
  }

  loadRecommendations() {
    this.isLoading = true;
    this.recommendationService.analyzeAdHoc(this.requirement).subscribe({
      next: (list) => {
        let result = list;
        if (this.urgentOnly) {
          result = result.filter(r => r.estimatedImpact.isUrgent);
        }
        if (this.minScoreFilter !== null) {
          result = result.filter(r => r.compatibilityScore >= this.minScoreFilter!);
        }
        this.recommendations = result;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastService.error('Failed to load AI recommendations.');
      }
    });
  }

  onRequirementChange() {
    this.loadRecommendations();
  }

  isCategorySelected(cat: string): boolean {
    return this.requirement.preferredCategories?.includes(cat) || false;
  }

  toggleCategory(cat: string) {
    if (!this.requirement.preferredCategories) {
      this.requirement.preferredCategories = [];
    }
    const idx = this.requirement.preferredCategories.indexOf(cat);
    if (idx >= 0) {
      this.requirement.preferredCategories.splice(idx, 1);
    } else {
      this.requirement.preferredCategories.push(cat);
    }
    this.onRequirementChange();
  }

  savePreferences() {
    this.isSavingReq = true;
    this.recommendationService.updateRequirement(this.requirement).subscribe({
      next: (saved) => {
        this.isSavingReq = false;
        this.requirement = saved;
        this.toastService.success('NGO Distribution Preferences saved successfully!');
      },
      error: () => {
        this.isSavingReq = false;
        this.toastService.error('Failed to save preferences.');
      }
    });
  }

  resetFilters() {
    this.requirement.targetServings = 50;
    this.requirement.urgencyLevel = 'HIGH';
    this.requirement.preferredFoodType = 'ANY';
    this.requirement.preferredCategories = ['COOKED_MEALS', 'BAKERY', 'FRUITS_VEGETABLES'];
    this.urgentOnly = false;
    this.minScoreFilter = null;
    this.loadRecommendations();
  }

  openRequestModal(rec: RecommendationDto) {
    this.selectedRec = rec;
    this.requestedQuantity = rec.recommendedQuantity;
    this.requestMessage = rec.suggestedMessage;
  }

  submitRequest() {
    if (!this.selectedRec || this.requestedQuantity <= 0) return;

    this.isSubmitting = true;
    this.requestService.createRequest({
      donationId: this.selectedRec.donation.id,
      requestedQuantity: this.requestedQuantity,
      message: this.requestMessage
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastService.success(`Food request sent to ${this.selectedRec?.donation.donorOrganization}!`);
        this.selectedRec = null;
        this.loadRecommendations();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.toastService.error(err.error?.message || 'Failed to submit food request.');
      }
    });
  }

  getScoreBadgeClass(score: number): string {
    if (score >= 90) return 'bg-success';
    if (score >= 80) return 'bg-primary';
    if (score >= 65) return 'bg-warning text-dark';
    return 'bg-secondary';
  }

  getTierBadgeClass(tier: string): string {
    switch (tier) {
      case 'EXCEPTIONAL': return 'bg-success text-white';
      case 'STRONG': return 'bg-primary text-white';
      case 'GOOD': return 'bg-warning text-dark';
      default: return 'bg-secondary text-white';
    }
  }

  getTierBackground(tier: string): string {
    switch (tier) {
      case 'EXCEPTIONAL': return 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(255, 255, 255, 0.95) 100%)';
      case 'STRONG': return 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(255, 255, 255, 0.95) 100%)';
      default: return 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(255, 255, 255, 0.95) 100%)';
    }
  }
}
