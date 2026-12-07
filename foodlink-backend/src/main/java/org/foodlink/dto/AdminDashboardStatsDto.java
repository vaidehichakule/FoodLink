package org.foodlink.dto;

import java.util.Map;

public class AdminDashboardStatsDto {

    private long totalUsers;
    private long totalDonors;
    private long totalNgos;
    private long totalVolunteers;
    private long totalDonations;
    private long activeDonations;
    private long completedDonations;
    private long pendingRequests;
    private long expiredDonations;
    private double totalQuantityRedistributed;
    private long totalPeopleServed;

    private Map<String, Long> categoryBreakdown;
    private Map<String, Long> statusBreakdown;
    private Map<String, Long> monthlyTrend;

    public AdminDashboardStatsDto() {}

    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }

    public long getTotalDonors() { return totalDonors; }
    public void setTotalDonors(long totalDonors) { this.totalDonors = totalDonors; }

    public long getTotalNgos() { return totalNgos; }
    public void setTotalNgos(long totalNgos) { this.totalNgos = totalNgos; }

    public long getTotalVolunteers() { return totalVolunteers; }
    public void setTotalVolunteers(long totalVolunteers) { this.totalVolunteers = totalVolunteers; }

    public long getTotalDonations() { return totalDonations; }
    public void setTotalDonations(long totalDonations) { this.totalDonations = totalDonations; }

    public long getActiveDonations() { return activeDonations; }
    public void setActiveDonations(long activeDonations) { this.activeDonations = activeDonations; }

    public long getCompletedDonations() { return completedDonations; }
    public void setCompletedDonations(long completedDonations) { this.completedDonations = completedDonations; }

    public long getPendingRequests() { return pendingRequests; }
    public void setPendingRequests(long pendingRequests) { this.pendingRequests = pendingRequests; }

    public long getExpiredDonations() { return expiredDonations; }
    public void setExpiredDonations(long expiredDonations) { this.expiredDonations = expiredDonations; }

    public double getTotalQuantityRedistributed() { return totalQuantityRedistributed; }
    public void setTotalQuantityRedistributed(double totalQuantityRedistributed) { this.totalQuantityRedistributed = totalQuantityRedistributed; }

    public long getTotalPeopleServed() { return totalPeopleServed; }
    public void setTotalPeopleServed(long totalPeopleServed) { this.totalPeopleServed = totalPeopleServed; }

    public Map<String, Long> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(Map<String, Long> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }

    public Map<String, Long> getStatusBreakdown() { return statusBreakdown; }
    public void setStatusBreakdown(Map<String, Long> statusBreakdown) { this.statusBreakdown = statusBreakdown; }

    public Map<String, Long> getMonthlyTrend() { return monthlyTrend; }
    public void setMonthlyTrend(Map<String, Long> monthlyTrend) { this.monthlyTrend = monthlyTrend; }
}
