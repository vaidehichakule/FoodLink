package org.foodlink.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "donors")
public class DonorProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 100)
    private String organizationName;

    @Column(length = 50)
    private String donorType; // RESTAURANT, HOTEL, CATERER, EVENT_ORGANIZER, HOSTEL, INDIVIDUAL, OTHER

    @Column(length = 255)
    private String address;

    @Column(length = 100)
    private String city;

    @Column(length = 100)
    private String contactPerson;

    private boolean isVerified = true;

    public DonorProfile() {}

    public DonorProfile(User user, String organizationName, String donorType, String address, String city, String contactPerson) {
        this.user = user;
        this.organizationName = organizationName;
        this.donorType = donorType;
        this.address = address;
        this.city = city;
        this.contactPerson = contactPerson;
        this.isVerified = true;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }

    public String getDonorType() { return donorType; }
    public void setDonorType(String donorType) { this.donorType = donorType; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getContactPerson() { return contactPerson; }
    public void setContactPerson(String contactPerson) { this.contactPerson = contactPerson; }

    public boolean isVerified() { return isVerified; }
    public void setVerified(boolean verified) { isVerified = verified; }
}
