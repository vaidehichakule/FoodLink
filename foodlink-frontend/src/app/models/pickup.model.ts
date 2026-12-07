export type TaskStatus =
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'ON_THE_WAY'
  | 'FOOD_COLLECTED'
  | 'DELIVERED'
  | 'COMPLETED';

export interface PickupTaskDto {
  id: number;
  donationId: number;
  foodName: string;
  quantity: number;
  quantityUnit: string;
  servingsCount: number;
  instructions?: string;
  donorId: number;
  donorName: string;
  donorOrganization: string;
  donorPhone: string;
  pickupAddress: string;
  pickupCity: string;
  ngoId: number;
  ngoName: string;
  ngoPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  volunteerId?: number;
  volunteerName?: string;
  volunteerPhone?: string;
  volunteerVehicle?: string;
  status: TaskStatus;
  scheduledPickupTime?: string;
  scheduledDeliveryTime?: string;
  pickupNotes?: string;
  deliveryNotes?: string;
  proofImageUrl?: string;
  assignedAt: string;
  collectedAt?: string;
  deliveredAt?: string;
  completedAt?: string;
}

export interface UpdatePickupStatusDto {
  status: TaskStatus;
  remarks?: string;
  proofImageUrl?: string;
}
