package org.foodlink.service;

import org.foodlink.dto.AdminDashboardStatsDto;
import org.foodlink.dto.UserDto;
import org.foodlink.dto.VerifyNgoRequest;
import org.foodlink.entity.*;
import org.foodlink.exception.BadRequestException;
import org.foodlink.exception.ResourceNotFoundException;
import org.foodlink.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final FoodDonationRepository donationRepository;
    private final DonationRequestRepository requestRepository;
    private final NotificationService notificationService;

    public AdminService(UserRepository userRepository,
                        DonorProfileRepository donorProfileRepository,
                        NgoProfileRepository ngoProfileRepository,
                        VolunteerProfileRepository volunteerProfileRepository,
                        FoodDonationRepository donationRepository,
                        DonationRequestRepository requestRepository,
                        NotificationService notificationService) {
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.donationRepository = donationRepository;
        this.requestRepository = requestRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public AdminDashboardStatsDto getDashboardStats() {
        AdminDashboardStatsDto stats = new AdminDashboardStatsDto();
        stats.setTotalUsers(userRepository.count());
        stats.setTotalDonors(userRepository.countByRole(Role.ROLE_DONOR));
        stats.setTotalNgos(userRepository.countByRole(Role.ROLE_NGO));
        stats.setTotalVolunteers(userRepository.countByRole(Role.ROLE_VOLUNTEER));

        stats.setTotalDonations(donationRepository.count());
        long active = donationRepository.countByStatus(DonationStatus.AVAILABLE)
                + donationRepository.countByStatus(DonationStatus.REQUESTED)
                + donationRepository.countByStatus(DonationStatus.ACCEPTED)
                + donationRepository.countByStatus(DonationStatus.PICKUP_SCHEDULED)
                + donationRepository.countByStatus(DonationStatus.PICKED_UP);
        stats.setActiveDonations(active);
        stats.setCompletedDonations(donationRepository.countByStatus(DonationStatus.COMPLETED));
        stats.setPendingRequests(requestRepository.countByStatus(RequestStatus.PENDING));
        stats.setExpiredDonations(donationRepository.countByStatus(DonationStatus.EXPIRED));

        Double redistributed = donationRepository.sumCompletedQuantity();
        stats.setTotalQuantityRedistributed(redistributed != null ? redistributed : 0.0);

        Long servings = donationRepository.sumCompletedServings();
        stats.setTotalPeopleServed(servings != null ? servings : 0L);

        // Category breakdown
        Map<String, Long> categoryMap = new LinkedHashMap<>();
        for (Object[] row : donationRepository.countDonationsByCategory()) {
            if (row != null && row.length >= 2 && row[0] != null) {
                String catName = row[0].toString();
                Long cnt = row[1] instanceof Number ? ((Number) row[1]).longValue() : 0L;
                categoryMap.put(catName, cnt);
            }
        }
        stats.setCategoryBreakdown(categoryMap);

        // Status breakdown
        Map<String, Long> statusMap = new LinkedHashMap<>();
        for (Object[] row : donationRepository.countDonationsByStatus()) {
            if (row != null && row.length >= 2 && row[0] != null) {
                String stName = row[0].toString();
                Long cnt = row[1] instanceof Number ? ((Number) row[1]).longValue() : 0L;
                statusMap.put(stName, cnt);
            }
        }
        stats.setStatusBreakdown(statusMap);

        // Monthly trend (group by YYYY-MM)
        Map<String, Long> monthlyTrend = new TreeMap<>();
        List<FoodDonation> all = donationRepository.findAll();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM yyyy");
        for (FoodDonation d : all) {
            String month = d.getCreatedAt().format(fmt);
            monthlyTrend.put(month, monthlyTrend.getOrDefault(month, 0L) + 1);
        }
        stats.setMonthlyTrend(monthlyTrend);

        return stats;
    }

    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers(Role role, String search) {
        List<User> users;
        if (role != null) {
            users = userRepository.findByRole(role);
        } else {
            users = userRepository.findAll();
        }

        return users.stream()
                .filter(u -> {
                    if (search != null && !search.trim().isEmpty()) {
                        String s = search.trim().toLowerCase();
                        boolean matchName = u.getFullName().toLowerCase().contains(s);
                        boolean matchEmail = u.getEmail().toLowerCase().contains(s);
                        return matchName || matchEmail;
                    }
                    return true;
                })
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::mapUserToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDto toggleUserStatus(Long userId) {
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (u.getStatus() == UserStatus.ACTIVE) {
            u.setStatus(UserStatus.INACTIVE);
        } else {
            u.setStatus(UserStatus.ACTIVE);
        }

        return mapUserToDto(userRepository.save(u));
    }

    @Transactional
    public void deleteUser(Long userId) {
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (u.getRole() == Role.ROLE_ADMIN) {
            throw new BadRequestException("Cannot delete admin account.");
        }
        userRepository.delete(u);
    }

    @Transactional
    public UserDto verifyNgo(Long userId, VerifyNgoRequest req) {
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        NgoProfile ngo = ngoProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("NGO profile not found"));

        ngo.setVerified(req.isVerified());
        ngo.setVerificationNotes(req.getNotes());
        ngoProfileRepository.save(ngo);

        if (req.isVerified()) {
            u.setStatus(UserStatus.ACTIVE);
            notificationService.sendNotification(
                    u,
                    "NGO Account Verified!",
                    "Congratulations! Your NGO profile has been verified and approved by the administrator. You can now request surplus food.",
                    NotificationType.SYSTEM,
                    "/ngo/browse"
            );
        } else {
            notificationService.sendNotification(
                    u,
                    "NGO Verification Update",
                    "Your NGO verification request was updated: " + (req.getNotes() != null ? req.getNotes() : "Verification declined."),
                    NotificationType.SYSTEM,
                    "/ngo/dashboard"
            );
        }

        return mapUserToDto(userRepository.save(u));
    }

    private UserDto mapUserToDto(User u) {
        UserDto dto = new UserDto();
        dto.setId(u.getId());
        dto.setEmail(u.getEmail());
        dto.setFullName(u.getFullName());
        dto.setPhone(u.getPhone());
        dto.setRole(u.getRole());
        dto.setStatus(u.getStatus());
        dto.setCreatedAt(u.getCreatedAt());

        if (u.getRole() == Role.ROLE_DONOR) {
            donorProfileRepository.findByUserId(u.getId()).ifPresent(p -> {
                dto.setOrganizationOrNgoName(p.getOrganizationName());
                dto.setAddress(p.getAddress());
                dto.setCity(p.getCity());
                dto.setIsVerified(p.isVerified());
            });
        } else if (u.getRole() == Role.ROLE_NGO) {
            ngoProfileRepository.findByUserId(u.getId()).ifPresent(p -> {
                dto.setOrganizationOrNgoName(p.getNgoName());
                dto.setRegistrationNumber(p.getRegistrationNumber());
                dto.setAddress(p.getAddress());
                dto.setCity(p.getCity());
                dto.setIsVerified(p.isVerified());
            });
        } else if (u.getRole() == Role.ROLE_VOLUNTEER) {
            volunteerProfileRepository.findByUserId(u.getId()).ifPresent(p -> {
                dto.setVehicleType(p.getVehicleType());
                dto.setCity(p.getCity());
                dto.setTotalDeliveries(p.getTotalDeliveries());
            });
        }

        return dto;
    }
}
