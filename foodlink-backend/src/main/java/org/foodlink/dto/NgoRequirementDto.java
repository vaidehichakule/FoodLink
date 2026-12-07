package org.foodlink.dto;

import java.time.LocalDateTime;
import java.util.List;

public class NgoRequirementDto {
    private Long id;
    private Long ngoUserId;
    private String ngoName;
    private List<String> preferredCategories;
    private String preferredFoodType; // ANY, VEGETARIAN, NON_VEGETARIAN, VEGAN
    private Double minQuantity;
    private Double maxQuantity;
    private Integer targetServings;
    private String servingCity;
    private String servingArea;
    private String urgencyLevel; // NORMAL, HIGH, CRITICAL
    private Integer maxDistanceKm;
    private String notes;
    private LocalDateTime updatedAt;

    public NgoRequirementDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getNgoUserId() { return ngoUserId; }
    public void setNgoUserId(Long ngoUserId) { this.ngoUserId = ngoUserId; }

    public String getNgoName() { return ngoName; }
    public void setNgoName(String ngoName) { this.ngoName = ngoName; }

    public List<String> getPreferredCategories() { return preferredCategories; }
    public void setPreferredCategories(List<String> preferredCategories) { this.preferredCategories = preferredCategories; }

    public String getPreferredFoodType() { return preferredFoodType; }
    public void setPreferredFoodType(String preferredFoodType) { this.preferredFoodType = preferredFoodType; }

    public Double getMinQuantity() { return minQuantity; }
    public void setMinQuantity(Double minQuantity) { this.minQuantity = minQuantity; }

    public Double getMaxQuantity() { return maxQuantity; }
    public void setMaxQuantity(Double maxQuantity) { this.maxQuantity = maxQuantity; }

    public Integer getTargetServings() { return targetServings; }
    public void setTargetServings(Integer targetServings) { this.targetServings = targetServings; }

    public String getServingCity() { return servingCity; }
    public void setServingCity(String servingCity) { this.servingCity = servingCity; }

    public String getServingArea() { return servingArea; }
    public void setServingArea(String servingArea) { this.servingArea = servingArea; }

    public String getUrgencyLevel() { return urgencyLevel; }
    public void setUrgencyLevel(String urgencyLevel) { this.urgencyLevel = urgencyLevel; }

    public Integer getMaxDistanceKm() { return maxDistanceKm; }
    public void setMaxDistanceKm(Integer maxDistanceKm) { this.maxDistanceKm = maxDistanceKm; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
