export interface NotificationDto {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface AdminDashboardStatsDto {
  totalUsers: number;
  totalDonors: number;
  totalNgos: number;
  totalVolunteers: number;
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  pendingRequests: number;
  expiredDonations: number;
  totalQuantityRedistributed: number;
  totalPeopleServed: number;
  categoryBreakdown: { [key: string]: number };
  statusBreakdown: { [key: string]: number };
  monthlyTrend: { [key: string]: number };
}
