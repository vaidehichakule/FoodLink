import { DonationDto } from './donation.model';

export interface ImpactMetrics {
  mealsProvided: number;
  foodWastePreventedKg: number;
  co2eSavedKg: number;
  hoursToExpiry: number;
  isUrgent: boolean;
}

export interface RecommendationDto {
  donation: DonationDto;
  compatibilityScore: number;
  matchTier: 'EXCEPTIONAL' | 'STRONG' | 'GOOD' | 'MODERATE';
  recommendationReason: string;
  scoreBreakdown: {
    categoryMatch: number;
    quantityFit: number;
    urgencyRisk: number;
    locationProximity: number;
  };
  keyStrengths: string[];
  recommendedQuantity: number;
  suggestedMessage: string;
  estimatedImpact: ImpactMetrics;
}

export interface NgoRequirementDto {
  id?: number;
  ngoUserId?: number;
  ngoName?: string;
  preferredCategories: string[];
  preferredFoodType: string;
  minQuantity?: number;
  maxQuantity?: number;
  targetServings: number;
  servingCity: string;
  servingArea: string;
  urgencyLevel: 'NORMAL' | 'HIGH' | 'CRITICAL';
  maxDistanceKm?: number;
  notes?: string;
  updatedAt?: string;
}
