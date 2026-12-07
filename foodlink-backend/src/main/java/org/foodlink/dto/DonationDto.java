package org.foodlink.dto;

import org.foodlink.entity.DonationCategory;
import org.foodlink.entity.DonationStatus;
import org.foodlink.entity.FoodCondition;
import org.foodlink.entity.FoodType;

import java.time.LocalDateTime;

public class DonationDto {

    private Long id;
    private Long donorId;
    private String donorName;
    private String donorOrganization;
    private String donorPhone;
    private String foodName;
    private DonationCategory category;
    private FoodType foodType;
    private Double quantity;
    private String quantityUnit;
    private Integer servingsCount;
    private String description;
    private LocalDateTime preparationDateTime;
    private LocalDateTime expiryDateTime;
    private FoodCondition foodCondition;
    private String pickupAddress;
    private String pickupCity;
    private String pickupDate;
    private String pickupTime;
    private String instructions;
    private String imageUrl;
    private DonationStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Additional info for tracking
    private Long activeRequestId;
    private String acceptedNgoName;
    private Long activePickupTaskId;
    private String pickupVolunteerName;

    public DonationDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getDonorId() { return donorId; }
    public void setDonorId(Long donorId) { this.donorId = donorId; }

    public String getDonorName() { return donorName; }
    public void setDonorName(String donorName) { this.donorName = donorName; }

    public String getDonorOrganization() { return donorOrganization; }
    public void setDonorOrganization(String donorOrganization) { this.donorOrganization = donorOrganization; }

    public String getDonorPhone() { return donorPhone; }
    public void setDonorPhone(String donorPhone) { this.donorPhone = donorPhone; }

    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }

    public DonationCategory getCategory() { return category; }
    public void setCategory(DonationCategory category) { this.category = category; }

    public FoodType getFoodType() { return foodType; }
    public void setFoodType(FoodType foodType) { this.foodType = foodType; }

    public Double getQuantity() { return quantity; }
    public void setQuantity(Double quantity) { this.quantity = quantity; }

    public String getQuantityUnit() { return quantityUnit; }
    public void setQuantityUnit(String quantityUnit) { this.quantityUnit = quantityUnit; }

    public Integer getServingsCount() { return servingsCount; }
    public void setServingsCount(Integer servingsCount) { this.servingsCount = servingsCount; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getPreparationDateTime() { return preparationDateTime; }
    public void setPreparationDateTime(LocalDateTime preparationDateTime) { this.preparationDateTime = preparationDateTime; }

    public LocalDateTime getExpiryDateTime() { return expiryDateTime; }
    public void setExpiryDateTime(LocalDateTime expiryDateTime) { this.expiryDateTime = expiryDateTime; }

    public FoodCondition getFoodCondition() { return foodCondition; }
    public void setFoodCondition(FoodCondition foodCondition) { this.foodCondition = foodCondition; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public String getPickupCity() { return pickupCity; }
    public void setPickupCity(String pickupCity) { this.pickupCity = pickupCity; }

    public String getPickupDate() { return pickupDate; }
    public void setPickupDate(String pickupDate) { this.pickupDate = pickupDate; }

    public String getPickupTime() { return pickupTime; }
    public void setPickupTime(String pickupTime) { this.pickupTime = pickupTime; }

    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public DonationStatus getStatus() { return status; }
    public void setStatus(DonationStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public Long getActiveRequestId() { return activeRequestId; }
    public void setActiveRequestId(Long activeRequestId) { this.activeRequestId = activeRequestId; }

    public String getAcceptedNgoName() { return acceptedNgoName; }
    public void setAcceptedNgoName(String acceptedNgoName) { this.acceptedNgoName = acceptedNgoName; }

    public Long getActivePickupTaskId() { return activePickupTaskId; }
    public void setActivePickupTaskId(Long activePickupTaskId) { this.activePickupTaskId = activePickupTaskId; }

    public String getPickupVolunteerName() { return pickupVolunteerName; }
    public void setPickupVolunteerName(String pickupVolunteerName) { this.pickupVolunteerName = pickupVolunteerName; }
}
