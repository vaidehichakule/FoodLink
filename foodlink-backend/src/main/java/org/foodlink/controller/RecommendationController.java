package org.foodlink.controller;

import org.foodlink.dto.NgoRequirementDto;
import org.foodlink.dto.RecommendationDto;
import org.foodlink.entity.DonationCategory;
import org.foodlink.security.UserPrincipal;
import org.foodlink.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping
    public ResponseEntity<List<RecommendationDto>> getRecommendations(
            @RequestParam(required = false) Integer minScore,
            @RequestParam(required = false) Boolean urgentOnly,
            @RequestParam(required = false) DonationCategory category,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(recommendationService.getRecommendationsForNgo(
                currentUser.getId(), minScore, urgentOnly, category
        ));
    }

    @PostMapping("/analyze")
    public ResponseEntity<List<RecommendationDto>> analyzeAdHoc(
            @RequestBody NgoRequirementDto adHocReq,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        Long userId = currentUser != null ? currentUser.getId() : null;
        return ResponseEntity.ok(recommendationService.analyzeAdHocRequirement(adHocReq, userId));
    }

    @GetMapping("/requirement")
    public ResponseEntity<NgoRequirementDto> getRequirement(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(recommendationService.getNgoRequirement(currentUser.getId()));
    }

    @PutMapping("/requirement")
    public ResponseEntity<NgoRequirementDto> updateRequirement(
            @RequestBody NgoRequirementDto reqDto,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(recommendationService.updateNgoRequirement(currentUser.getId(), reqDto));
    }
}
