package org.foodlink.controller;

import org.foodlink.dto.AdminDashboardStatsDto;
import org.foodlink.dto.DonationDto;
import org.foodlink.dto.UserDto;
import org.foodlink.dto.VerifyNgoRequest;
import org.foodlink.entity.DonationStatus;
import org.foodlink.entity.Role;
import org.foodlink.security.UserPrincipal;
import org.foodlink.service.AdminService;
import org.foodlink.service.DonationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final DonationService donationService;

    public AdminController(AdminService adminService, DonationService donationService) {
        this.adminService = adminService;
        this.donationService = donationService;
    }

    @GetMapping("/reports/public")
    public ResponseEntity<AdminDashboardStatsDto> getPublicStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/reports")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminDashboardStatsDto> getReports() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserDto>> getUsers(
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(adminService.getAllUsers(role, search));
    }

    @PutMapping("/users/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDto> toggleUserStatus(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleUserStatus(id));
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
    }

    @PutMapping("/ngos/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDto> verifyNgo(@PathVariable Long id, @RequestBody VerifyNgoRequest req) {
        return ResponseEntity.ok(adminService.verifyNgo(id, req));
    }

    @GetMapping("/donations")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DonationDto>> getAllDonations(@RequestParam(required = false) DonationStatus status) {
        return ResponseEntity.ok(donationService.getAllDonations(status));
    }

    @DeleteMapping("/donations/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> removeDonationListing(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal currentUser) {
        donationService.deleteDonation(id, currentUser.getId(), true);
        return ResponseEntity.ok(Map.of("message", "Listing removed successfully"));
    }
}
