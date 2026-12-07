export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface RequestDto {
  id: number;
  donationId: number;
  foodName: string;
  totalQuantity: number;
  quantityUnit: string;
  foodCategory: string;
  pickupAddress: string;
  pickupCity: string;
  donorId: number;
  donorName: string;
  donorOrganization: string;
  ngoId: number;
  ngoName: string;
  ngoPhone: string;
  ngoAddress: string;
  requestedQuantity: number;
  message: string;
  status: RequestStatus;
  requestedAt: string;
  respondedAt?: string;
}

export interface CreateRequestDto {
  donationId: number;
  requestedQuantity: number;
  message?: string;
}
