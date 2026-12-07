package org.foodlink.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ngo_requirements")
public class NgoRequirement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "ngo_user_id", nullable = false, unique = true)
    private User ngoUser;

    @Column(length = 500)
    private String preferredCategories = "COOKED_MEALS,BAKERY,FRUITS_VEGETABLES";

    @Column(length = 50)
    private String preferredFoodType = "ANY";

    private Double minQuantity = 5.0;

    private Double maxQuantity = 100.0;

    private Integer targetServings = 50;

    @Column(length = 100)
    private String servingCity = "Metropolis";

    @Column(length = 100)
    private String servingArea = "Downtown";

    @Column(length = 50)
    private String urgencyLevel = "HIGH"; // NORMAL, HIGH, CRITICAL

    private Integer maxDistanceKm = 15;

    @Column(columnDefinition = "TEXT")
    private String notes;

    private LocalDateTime updatedAt;

    public NgoRequirement() {}

    public NgoRequirement(User ngoUser) {
        this.ngoUser = ngoUser;
        this.preferredCategories = "COOKED_MEALS,BAKERY,FRUITS_VEGETABLES";
        this.preferredFoodType = "ANY";
        this.minQuantity = 5.0;
        this.maxQuantity = 100.0;
        this.targetServings = 50;
        this.servingCity = "Metropolis";
        this.servingArea = "Downtown";
        this.urgencyLevel = "HIGH";
        this.maxDistanceKm = 15;
        this.notes = "Evening community shelter dinner distribution for families in need.";
        this.updatedAt = LocalDateTime.now();
    }

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getNgoUser() { return ngoUser; }
    public void setNgoUser(User ngoUser) { this.ngoUser = ngoUser; }

    public String getPreferredCategories() { return preferredCategories; }
    public void setPreferredCategories(String preferredCategories) { this.preferredCategories = preferredCategories; }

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
