package org.foodlink.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "volunteers")
public class VolunteerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(length = 20)
    private String phone;

    @Column(length = 50)
    private String vehicleType; // BIKE, CAR, VAN, TRUCK, NONE

    @Column(length = 100)
    private String city;

    private boolean isAvailable = true;

    private int totalDeliveries = 0;

    public VolunteerProfile() {}

    public VolunteerProfile(User user, String fullName, String phone, String vehicleType, String city) {
        this.user = user;
        this.fullName = fullName;
        this.phone = phone;
        this.vehicleType = vehicleType;
        this.city = city;
        this.isAvailable = true;
        this.totalDeliveries = 0;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public boolean isAvailable() { return isAvailable; }
    public void setAvailable(boolean available) { isAvailable = available; }

    public int getTotalDeliveries() { return totalDeliveries; }
    public void setTotalDeliveries(int totalDeliveries) { this.totalDeliveries = totalDeliveries; }
}
