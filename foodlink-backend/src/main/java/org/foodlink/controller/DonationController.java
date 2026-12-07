package org.foodlink.controller;

import jakarta.validation.Valid;
import org.foodlink.dto.CreateDonationRequest;
import org.foodlink.dto.DonationDto;
import org.foodlink.entity.DonationCategory;
import org.foodlink.entity.DonationStatus;
import org.foodlink.entity.FoodType;
import org.foodlink.entity.Role;
import org.foodlink.security.UserPrincipal;
import org.foodlink.service.DonationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @PostMapping
    public ResponseEntity<DonationDto> createDonation(@Valid @RequestBody CreateDonationRequest req,
                                                      @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(donationService.createDonation(req, currentUser.getId()));
    }

    @GetMapping
    public ResponseEntity<List<DonationDto>> getAvailableDonations(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) DonationCategory category,
            @RequestParam(required = false) FoodType foodType,
            @RequestParam(required = false) String city) {
        return ResponseEntity.ok(donationService.getAvailableDonations(search, category, foodType, city));
    }

    @GetMapping("/public/available")
    public ResponseEntity<List<DonationDto>> getPublicAvailableDonations() {
        return ResponseEntity.ok(donationService.getAvailableDonations(null, null, null, null));
    }

    @GetMapping("/my")
    public ResponseEntity<List<DonationDto>> getMyDonations(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(donationService.getMyDonations(currentUser.getId()));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDonorStats(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(donationService.getDonorDashboardStats(currentUser.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DonationDto> getDonationById(@PathVariable Long id) {
        return ResponseEntity.ok(donationService.getDonationById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DonationDto> updateDonation(@PathVariable Long id,
                                                      @Valid @RequestBody CreateDonationRequest req,
                                                      @AuthenticationPrincipal UserPrincipal currentUser) {
        boolean isAdmin = currentUser.getRole() == Role.ROLE_ADMIN;
        return ResponseEntity.ok(donationService.updateDonation(id, req, currentUser.getId(), isAdmin));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelDonation(@PathVariable Long id,
                                            @AuthenticationPrincipal UserPrincipal currentUser) {
        boolean isAdmin = currentUser.getRole() == Role.ROLE_ADMIN;
        donationService.cancelDonation(id, currentUser.getId(), isAdmin);
        return ResponseEntity.ok(Map.of("message", "Donation cancelled successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDonation(@PathVariable Long id,
                                            @AuthenticationPrincipal UserPrincipal currentUser) {
        boolean isAdmin = currentUser.getRole() == Role.ROLE_ADMIN;
        donationService.deleteDonation(id, currentUser.getId(), isAdmin);
        return ResponseEntity.ok(Map.of("message", "Donation deleted successfully"));
    }
}
