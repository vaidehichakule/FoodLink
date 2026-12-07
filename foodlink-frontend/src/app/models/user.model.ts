export type UserRole = 'ROLE_DONOR' | 'ROLE_NGO' | 'ROLE_VOLUNTEER' | 'ROLE_ADMIN';
export type UserStatus = 'ACTIVE' | 'PENDING_VERIFICATION' | 'INACTIVE';

export interface UserSummary {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  organizationName?: string;
  verified?: boolean;
}

export interface AuthResponse extends UserSummary {
  token: string;
  tokenType: string;
}

export interface UserDto {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  organizationOrNgoName?: string;
  registrationNumber?: string;
  address?: string;
  city?: string;
  isVerified?: boolean;
  vehicleType?: string;
  totalDeliveries?: number;
}
