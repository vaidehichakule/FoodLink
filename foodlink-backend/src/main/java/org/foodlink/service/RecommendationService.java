package org.foodlink.service;

import org.foodlink.dto.DonationDto;
import org.foodlink.dto.NgoRequirementDto;
import org.foodlink.dto.RecommendationDto;
import org.foodlink.entity.*;
import org.foodlink.exception.ResourceNotFoundException;
import org.foodlink.repository.FoodDonationRepository;
import org.foodlink.repository.NgoProfileRepository;
import org.foodlink.repository.NgoRequirementRepository;
import org.foodlink.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    private static final Logger log = LoggerFactory.getLogger(RecommendationService.class);

    private final FoodDonationRepository donationRepository;
    private final NgoRequirementRepository requirementRepository;
    private final UserRepository userRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final DonationService donationService;

    public RecommendationService(FoodDonationRepository donationRepository,
                                 NgoRequirementRepository requirementRepository,
                                 UserRepository userRepository,
                                 NgoProfileRepository ngoProfileRepository,
                                 DonationService donationService) {
        this.donationRepository = donationRepository;
        this.requirementRepository = requirementRepository;
        this.userRepository = userRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.donationService = donationService;
    }

    @Transactional(readOnly = true)
    public List<RecommendationDto> getRecommendationsForNgo(Long ngoUserId, Integer minScore, Boolean urgentOnly, DonationCategory category) {
        User ngoUser = userRepository.findById(ngoUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        NgoRequirement req = requirementRepository.findByNgoUserId(ngoUserId)
                .orElseGet(() -> createDefaultRequirement(ngoUser));

        NgoRequirementDto reqDto = mapRequirementToDto(req);
        return calculateRecommendations(reqDto, minScore, urgentOnly, category);
    }

    @Transactional(readOnly = true)
    public List<RecommendationDto> analyzeAdHocRequirement(NgoRequirementDto adHocReq, Long ngoUserId) {
        if (adHocReq.getServingCity() == null && ngoUserId != null) {
            ngoProfileRepository.findByUserId(ngoUserId).ifPresent(p -> {
                adHocReq.setServingCity(p.getCity());
            });
        }
        return calculateRecommendations(adHocReq, 35, false, null);
    }

    @Transactional
    public NgoRequirementDto getNgoRequirement(Long ngoUserId) {
        User ngoUser = userRepository.findById(ngoUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        NgoRequirement req = requirementRepository.findByNgoUserId(ngoUserId)
                .orElseGet(() -> {
                    NgoRequirement newReq = createDefaultRequirement(ngoUser);
                    return requirementRepository.save(newReq);
                });

        return mapRequirementToDto(req);
    }

    @Transactional
    public NgoRequirementDto updateNgoRequirement(Long ngoUserId, NgoRequirementDto reqDto) {
        User ngoUser = userRepository.findById(ngoUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        NgoRequirement req = requirementRepository.findByNgoUserId(ngoUserId)
                .orElseGet(() -> new NgoRequirement(ngoUser));

        if (reqDto.getPreferredCategories() != null && !reqDto.getPreferredCategories().isEmpty()) {
            req.setPreferredCategories(String.join(",", reqDto.getPreferredCategories()));
        }
        if (reqDto.getPreferredFoodType() != null) {
            req.setPreferredFoodType(reqDto.getPreferredFoodType());
        }
        if (reqDto.getMinQuantity() != null) {
            req.setMinQuantity(reqDto.getMinQuantity());
        }
        if (reqDto.getMaxQuantity() != null) {
            req.setMaxQuantity(reqDto.getMaxQuantity());
        }
        if (reqDto.getTargetServings() != null) {
            req.setTargetServings(reqDto.getTargetServings());
        }
        if (reqDto.getServingCity() != null) {
            req.setServingCity(reqDto.getServingCity());
        }
        if (reqDto.getServingArea() != null) {
            req.setServingArea(reqDto.getServingArea());
        }
        if (reqDto.getUrgencyLevel() != null) {
            req.setUrgencyLevel(reqDto.getUrgencyLevel());
        }
        if (reqDto.getMaxDistanceKm() != null) {
            req.setMaxDistanceKm(reqDto.getMaxDistanceKm());
        }
        if (reqDto.getNotes() != null) {
            req.setNotes(reqDto.getNotes());
        }

        NgoRequirement saved = requirementRepository.save(req);
        return mapRequirementToDto(saved);
    }

    private List<RecommendationDto> calculateRecommendations(NgoRequirementDto req, Integer minScore, Boolean urgentOnly, DonationCategory filterCategory) {
        LocalDateTime now = LocalDateTime.now();
        List<FoodDonation> availableDonations = donationRepository
                .findByStatusAndExpiryDateTimeAfterOrderByCreatedAtDesc(DonationStatus.AVAILABLE, now);

        List<RecommendationDto> recommendations = new ArrayList<>();

        for (FoodDonation d : availableDonations) {
            if (filterCategory != null && d.getCategory() != filterCategory) {
                continue;
            }

            RecommendationDto rec = scoreDonation(d, req, now);

            if (minScore != null && rec.getCompatibilityScore() < minScore) {
                continue;
            }

            if (urgentOnly != null && urgentOnly && !rec.getEstimatedImpact().isUrgent()) {
                continue;
            }

            recommendations.add(rec);
        }

        // Sort primarily by compatibility score descending, then by shortest expiry time (most urgent)
        recommendations.sort((a, b) -> {
            int scoreCmp = Integer.compare(b.getCompatibilityScore(), a.getCompatibilityScore());
            if (scoreCmp != 0) return scoreCmp;
            return Double.compare(a.getEstimatedImpact().getHoursToExpiry(), b.getEstimatedImpact().getHoursToExpiry());
        });

        return recommendations;
    }

    private RecommendationDto scoreDonation(FoodDonation d, NgoRequirementDto req, LocalDateTime now) {
        RecommendationDto dto = new RecommendationDto();
        dto.setDonation(donationService.getDonationById(d.getId()));

        List<String> keyStrengths = new ArrayList<>();
        Map<String, Integer> breakdown = new HashMap<>();

        // 1. Category & Dietary Scoring (Weight: 25%)
        int categoryScore = 80;
        List<String> prefCats = req.getPreferredCategories() != null ? req.getPreferredCategories() : Collections.emptyList();
        if (prefCats.isEmpty()) {
            categoryScore = 85;
        } else if (prefCats.stream().anyMatch(c -> c.equalsIgnoreCase(d.getCategory().name()))) {
            categoryScore = 100;
            keyStrengths.add("Category Match: " + formatEnum(d.getCategory().name()));
        } else {
            categoryScore = 40;
        }

        int dietaryScore = 90;
        String prefDiet = req.getPreferredFoodType() != null ? req.getPreferredFoodType().toUpperCase() : "ANY";
        String donationDiet = d.getFoodType() != null ? d.getFoodType().name() : "VEGETARIAN";

        if ("ANY".equals(prefDiet) || prefDiet.equalsIgnoreCase(donationDiet)) {
            dietaryScore = 100;
            keyStrengths.add("Dietary Match: " + formatEnum(donationDiet));
        } else if ("VEGETARIAN".equals(prefDiet) && "VEGAN".equals(donationDiet)) {
            dietaryScore = 100;
            keyStrengths.add("Dietary Match: Vegan satisfies Vegetarian");
        } else if ("VEGAN".equals(prefDiet) && "VEGETARIAN".equals(donationDiet)) {
            dietaryScore = 45;
        } else if (("VEGETARIAN".equals(prefDiet) || "VEGAN".equals(prefDiet)) && "NON_VEGETARIAN".equals(donationDiet)) {
            dietaryScore = 15;
        } else {
            dietaryScore = 70;
        }

        int finalCategoryDietScore = (int) Math.round(categoryScore * 0.65 + dietaryScore * 0.35);
        breakdown.put("categoryMatch", finalCategoryDietScore);

        // 2. Quantity & Servings Fit (Weight: 25%)
        int targetServings = req.getTargetServings() != null && req.getTargetServings() > 0 ? req.getTargetServings() : 50;
        int dServings = d.getServingsCount() != null && d.getServingsCount() > 0 ? d.getServingsCount() : 1;

        double ratio = (double) dServings / targetServings;
        int quantityScore;

        if (ratio >= 0.85 && ratio <= 1.25) {
            quantityScore = 100;
            keyStrengths.add("Exact Servings Match (" + dServings + " servings for " + targetServings + " target)");
        } else if (ratio >= 0.60 && ratio <= 1.60) {
            quantityScore = 90;
            keyStrengths.add("Great Capacity Fit (" + dServings + " servings)");
        } else if (ratio < 0.60) {
            quantityScore = Math.max(30, (int) Math.round(ratio * 130));
            keyStrengths.add("Partial Batch (" + dServings + " of " + targetServings + " servings)");
        } else {
            // Surplus batch is large; NGO can take what they need
            quantityScore = 80;
            keyStrengths.add("Substantial Batch (" + dServings + " servings available)");
        }
        breakdown.put("quantityFit", quantityScore);

        // 3. Expiry Time & Urgency Risk Prioritization (Weight: 25%)
        Duration duration = Duration.between(now, d.getExpiryDateTime());
        double hoursRemaining = Math.max(0.1, duration.toMinutes() / 60.0);
        boolean isUrgent = hoursRemaining <= 10.0;
        String ngoUrgency = req.getUrgencyLevel() != null ? req.getUrgencyLevel().toUpperCase() : "HIGH";

        int urgencyScore;
        if (hoursRemaining <= 0) {
            urgencyScore = 0;
        } else if (hoursRemaining < 2.0) {
            urgencyScore = "CRITICAL".equals(ngoUrgency) ? 88 : 55;
            keyStrengths.add("Immediate Action Required (< 2h shelf life)");
        } else if (hoursRemaining <= 6.0) {
            // Prime rescue window - high risk of waste if not distributed
            urgencyScore = "CRITICAL".equals(ngoUrgency) ? 100 : ("HIGH".equals(ngoUrgency) ? 98 : 90);
            keyStrengths.add("Urgent Waste-Risk Rescue (expires in " + formatHours(hoursRemaining) + ")");
        } else if (hoursRemaining <= 12.0) {
            urgencyScore = "CRITICAL".equals(ngoUrgency) ? 96 : 90;
            keyStrengths.add("Fast-Redistribution Window (" + formatHours(hoursRemaining) + " left)");
        } else if (hoursRemaining <= 24.0) {
            urgencyScore = 82;
            keyStrengths.add("Comfortable Window (24h shelf life)");
        } else {
            urgencyScore = 72;
            keyStrengths.add("Extended Shelf Life (> 24h)");
        }
        breakdown.put("urgencyRisk", urgencyScore);

        // 4. Location & Proximity (Weight: 25%)
        int locationScore;
        String ngoCity = req.getServingCity() != null ? req.getServingCity().trim().toLowerCase() : "";
        String donCity = d.getPickupCity() != null ? d.getPickupCity().trim().toLowerCase() : "";
        String ngoArea = req.getServingArea() != null ? req.getServingArea().trim().toLowerCase() : "";
        String donAddress = d.getPickupAddress() != null ? d.getPickupAddress().trim().toLowerCase() : "";

        if (!ngoCity.isEmpty() && ngoCity.equalsIgnoreCase(donCity)) {
            if (!ngoArea.isEmpty() && donAddress.contains(ngoArea)) {
                locationScore = 100;
                keyStrengths.add("Hyper-Local: Same neighborhood (" + req.getServingArea() + ")");
            } else {
                locationScore = 90;
                keyStrengths.add("Local: Same city (" + d.getPickupCity() + ")");
            }
        } else if (ngoCity.isEmpty()) {
            locationScore = 80;
        } else {
            locationScore = 40;
        }
        breakdown.put("locationProximity", locationScore);

        // Composite Weighted Score
        double rawComposite = (finalCategoryDietScore * 0.25)
                + (quantityScore * 0.25)
                + (urgencyScore * 0.25)
                + (locationScore * 0.25);

        int totalScore = (int) Math.min(100, Math.max(10, Math.round(rawComposite)));
        dto.setCompatibilityScore(totalScore);
        dto.setScoreBreakdown(breakdown);
        dto.setKeyStrengths(keyStrengths);

        // Match Tier
        if (totalScore >= 90) {
            dto.setMatchTier("EXCEPTIONAL");
        } else if (totalScore >= 80) {
            dto.setMatchTier("STRONG");
        } else if (totalScore >= 65) {
            dto.setMatchTier("GOOD");
        } else {
            dto.setMatchTier("MODERATE");
        }

        // Recommended Quantity
        double recommendedQty;
        if (dServings <= targetServings) {
            recommendedQty = d.getQuantity();
        } else {
            // Pro-rate to target servings
            double proRated = Math.round((d.getQuantity() * targetServings / (double) dServings) * 10.0) / 10.0;
            recommendedQty = Math.max(1.0, Math.min(d.getQuantity(), proRated));
        }
        dto.setRecommendedQuantity(recommendedQty);

        // Environmental & Social Impact
        int meals = Math.min(dServings, targetServings);
        double foodWasteKg = Math.round(recommendedQty * 10.0) / 10.0;
        double co2eKg = Math.round(foodWasteKg * 2.5 * 10.0) / 10.0; // Standard UNEP factor ~2.5 kg CO2e per kg food saved
        double hoursLeftRounded = Math.round(hoursRemaining * 10.0) / 10.0;

        RecommendationDto.ImpactMetrics impact = new RecommendationDto.ImpactMetrics(
                meals, foodWasteKg, co2eKg, hoursLeftRounded, isUrgent
        );
        dto.setEstimatedImpact(impact);

        // Natural Language Explainability
        String reason = generateExplainabilityText(d, req, totalScore, hoursRemaining, meals, foodWasteKg);
        dto.setRecommendationReason(reason);

        // Suggested Message for Request
        dto.setSuggestedMessage(
                "Hello " + d.getDonor().getFullName() + ", our organization (" + (req.getNgoName() != null ? req.getNgoName() : "Community Food Bank") +
                ") has high compatibility (" + totalScore + "% match) to collect " + recommendedQty + " " + d.getQuantityUnit() +
                " of '" + d.getFoodName() + "' immediately for our " + targetServings + "-person distribution in " +
                (req.getServingCity() != null ? req.getServingCity() : "the local community") + ". We can pick up without delay to ensure zero waste."
        );

        return dto;
    }

    private String generateExplainabilityText(FoodDonation d, NgoRequirementDto req, int score, double hoursRemaining, int meals, double foodWasteKg) {
        StringBuilder sb = new StringBuilder();

        if (hoursRemaining <= 6.0) {
            sb.append("High-Urgency Rescue: ");
        } else if (score >= 90) {
            sb.append("Top Priority Recommendation: ");
        } else {
            sb.append("Recommended Surplus Match: ");
        }

        sb.append("Donation of '").append(d.getFoodName()).append("' (")
                .append(d.getServingsCount()).append(" servings, ")
                .append(d.getQuantity()).append(" ").append(d.getQuantityUnit()).append(") from ")
                .append(d.getPickupCity()).append(" has a ").append(score).append("% compatibility score with your requirements. ");

        if (hoursRemaining <= 6.0) {
            sb.append("This food expires in ").append(formatHours(hoursRemaining))
                    .append(" and requires immediate rescue to prevent spoilage. ");
        } else {
            sb.append("It provides ").append(formatHours(hoursRemaining)).append(" of distribution shelf-life. ");
        }

        sb.append("Accepting this batch directly feeds approx ").append(meals).append(" people and prevents ")
                .append(foodWasteKg).append(" kg of surplus food from going to landfill.");

        return sb.toString();
    }

    private NgoRequirement createDefaultRequirement(User ngoUser) {
        NgoRequirement req = new NgoRequirement(ngoUser);
        ngoProfileRepository.findByUserId(ngoUser.getId()).ifPresent(p -> {
            if (p.getCity() != null) req.setServingCity(p.getCity());
            if (p.getAddress() != null) req.setServingArea(p.getAddress());
        });
        return req;
    }

    private NgoRequirementDto mapRequirementToDto(NgoRequirement req) {
        NgoRequirementDto dto = new NgoRequirementDto();
        dto.setId(req.getId());
        dto.setNgoUserId(req.getNgoUser().getId());

        String ngoName = ngoProfileRepository.findByUserId(req.getNgoUser().getId())
                .map(NgoProfile::getNgoName)
                .orElse(req.getNgoUser().getFullName());
        dto.setNgoName(ngoName);

        if (req.getPreferredCategories() != null && !req.getPreferredCategories().trim().isEmpty()) {
            dto.setPreferredCategories(Arrays.stream(req.getPreferredCategories().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList()));
        } else {
            dto.setPreferredCategories(Arrays.asList("COOKED_MEALS", "BAKERY", "FRUITS_VEGETABLES"));
        }

        dto.setPreferredFoodType(req.getPreferredFoodType());
        dto.setMinQuantity(req.getMinQuantity());
        dto.setMaxQuantity(req.getMaxQuantity());
        dto.setTargetServings(req.getTargetServings());
        dto.setServingCity(req.getServingCity());
        dto.setServingArea(req.getServingArea());
        dto.setUrgencyLevel(req.getUrgencyLevel());
        dto.setMaxDistanceKm(req.getMaxDistanceKm());
        dto.setNotes(req.getNotes());
        dto.setUpdatedAt(req.getUpdatedAt());
        return dto;
    }

    private String formatHours(double hours) {
        if (hours < 1.0) {
            int mins = (int) Math.round(hours * 60);
            return mins + " mins";
        }
        int h = (int) hours;
        int m = (int) Math.round((hours - h) * 60);
        if (m == 0) return h + " hours";
        return h + "h " + m + "m";
    }

    private String formatEnum(String str) {
        if (str == null) return "";
        return Arrays.stream(str.toLowerCase().split("_"))
                .map(w -> Character.toUpperCase(w.charAt(0)) + w.substring(1))
                .collect(Collectors.joining(" "));
    }
}
