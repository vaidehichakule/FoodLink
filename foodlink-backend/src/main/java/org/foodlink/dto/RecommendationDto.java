package org.foodlink.dto;

import java.util.List;
import java.util.Map;

public class RecommendationDto {

    private DonationDto donation;
    private int compatibilityScore; // 0 to 100
    private String matchTier; // EXCEPTIONAL, STRONG, GOOD, MODERATE
    private String recommendationReason; // AI Natural Language explanation
    private Map<String, Integer> scoreBreakdown; // categoryMatch, quantityFit, urgencyRisk, locationProximity
    private List<String> keyStrengths;
    private Double recommendedQuantity;
    private String suggestedMessage;
    private ImpactMetrics estimatedImpact;

    public RecommendationDto() {}

    public static class ImpactMetrics {
        private Integer mealsProvided;
        private Double foodWastePreventedKg;
        private Double co2eSavedKg;
        private Double hoursToExpiry;
        private boolean isUrgent;

        public ImpactMetrics() {}

        public ImpactMetrics(Integer mealsProvided, Double foodWastePreventedKg, Double co2eSavedKg, Double hoursToExpiry, boolean isUrgent) {
            this.mealsProvided = mealsProvided;
            this.foodWastePreventedKg = foodWastePreventedKg;
            this.co2eSavedKg = co2eSavedKg;
            this.hoursToExpiry = hoursToExpiry;
            this.isUrgent = isUrgent;
        }

        public Integer getMealsProvided() { return mealsProvided; }
        public void setMealsProvided(Integer mealsProvided) { this.mealsProvided = mealsProvided; }

        public Double getFoodWastePreventedKg() { return foodWastePreventedKg; }
        public void setFoodWastePreventedKg(Double foodWastePreventedKg) { this.foodWastePreventedKg = foodWastePreventedKg; }

        public Double getCo2eSavedKg() { return co2eSavedKg; }
        public void setCo2eSavedKg(Double co2eSavedKg) { this.co2eSavedKg = co2eSavedKg; }

        public Double getHoursToExpiry() { return hoursToExpiry; }
        public void setHoursToExpiry(Double hoursToExpiry) { this.hoursToExpiry = hoursToExpiry; }

        public boolean isUrgent() { return isUrgent; }
        public void setUrgent(boolean urgent) { isUrgent = urgent; }
    }

    // Getters and Setters
    public DonationDto getDonation() { return donation; }
    public void setDonation(DonationDto donation) { this.donation = donation; }

    public int getCompatibilityScore() { return compatibilityScore; }
    public void setCompatibilityScore(int compatibilityScore) { this.compatibilityScore = compatibilityScore; }

    public String getMatchTier() { return matchTier; }
    public void setMatchTier(String matchTier) { this.matchTier = matchTier; }

    public String getRecommendationReason() { return recommendationReason; }
    public void setRecommendationReason(String recommendationReason) { this.recommendationReason = recommendationReason; }

    public Map<String, Integer> getScoreBreakdown() { return scoreBreakdown; }
    public void setScoreBreakdown(Map<String, Integer> scoreBreakdown) { this.scoreBreakdown = scoreBreakdown; }

    public List<String> getKeyStrengths() { return keyStrengths; }
    public void setKeyStrengths(List<String> keyStrengths) { this.keyStrengths = keyStrengths; }

    public Double getRecommendedQuantity() { return recommendedQuantity; }
    public void setRecommendedQuantity(Double recommendedQuantity) { this.recommendedQuantity = recommendedQuantity; }

    public String getSuggestedMessage() { return suggestedMessage; }
    public void setSuggestedMessage(String suggestedMessage) { this.suggestedMessage = suggestedMessage; }

    public ImpactMetrics getEstimatedImpact() { return estimatedImpact; }
    public void setEstimatedImpact(ImpactMetrics estimatedImpact) { this.estimatedImpact = estimatedImpact; }
}
