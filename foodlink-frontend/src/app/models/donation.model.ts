export type DonationCategory =
  | 'COOKED_MEALS'
  | 'RAW_INGREDIENTS'
  | 'PACKAGED_FOOD'
  | 'BAKERY'
  | 'FRUITS_VEGETABLES'
  | 'BEVERAGES'
  | 'DAIRY'
  | 'OTHER';

export type FoodType = 'VEGETARIAN' | 'NON_VEGETARIAN' | 'VEGAN';
export type FoodCondition = 'FRESH_HOT' | 'CHILLED' | 'PACKAGED_SEALED' | 'AMBIENT';
export type DonationStatus =
  | 'AVAILABLE'
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'PICKUP_SCHEDULED'
  | 'PICKED_UP'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface DonationDto {
  id: number;
  donorId: number;
  donorName: string;
  donorOrganization: string;
  donorPhone: string;
  foodName: string;
  category: DonationCategory;
  foodType: FoodType;
  quantity: number;
  quantityUnit: string;
  servingsCount: number;
  description: string;
  preparationDateTime: string;
  expiryDateTime: string;
  foodCondition: FoodCondition;
  pickupAddress: string;
  pickupCity: string;
  pickupDate: string;
  pickupTime: string;
  instructions: string;
  imageUrl: string;
  status: DonationStatus;
  createdAt: string;
  updatedAt: string;
  activeRequestId?: number;
  acceptedNgoName?: string;
  activePickupTaskId?: number;
  pickupVolunteerName?: string;
}

export interface CreateDonationRequest {
  foodName: string;
  category: DonationCategory;
  foodType: FoodType;
  quantity: number;
  quantityUnit: string;
  servingsCount: number;
  description?: string;
  preparationDateTime: string;
  expiryDateTime: string;
  foodCondition: FoodCondition;
  pickupAddress: string;
  pickupCity: string;
  pickupDate?: string;
  pickupTime?: string;
  instructions?: string;
  imageUrl?: string;
}
