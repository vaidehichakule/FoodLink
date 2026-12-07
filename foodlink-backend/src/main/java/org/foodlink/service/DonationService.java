package org.foodlink.service;

import org.foodlink.dto.CreateDonationRequest;
import org.foodlink.dto.DonationDto;
import org.foodlink.entity.*;
import org.foodlink.exception.BadRequestException;
import org.foodlink.exception.ResourceNotFoundException;
import org.foodlink.exception.UnauthorizedException;
import org.foodlink.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DonationService {

    private final FoodDonationRepository donationRepository;
    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final DonationRequestRepository requestRepository;
    private final PickupTaskRepository pickupTaskRepository;
    private final NotificationService notificationService;

    public DonationService(FoodDonationRepository donationRepository,
                           UserRepository userRepository,
                           DonorProfileRepository donorProfileRepository,
                           DonationRequestRepository requestRepository,
                           PickupTaskRepository pickupTaskRepository,
                           NotificationService notificationService) {
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.requestRepository = requestRepository;
        this.pickupTaskRepository = pickupTaskRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public DonationDto createDonation(CreateDonationRequest req, Long donorUserId) {
        User donor = userRepository.findById(donorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (donor.getRole() != Role.ROLE_DONOR && donor.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("Only donors can create food donations.");
        }

        if (req.getExpiryDateTime() != null && req.getExpiryDateTime().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Expiry date/time must be in the future.");
        }

        FoodDonation donation = new FoodDonation();
        donation.setDonor(donor);
        donation.setFoodName(req.getFoodName());
        donation.setCategory(req.getCategory());
        donation.setFoodType(req.getFoodType());
        donation.setQuantity(req.getQuantity());
        donation.setQuantityUnit(req.getQuantityUnit());
        donation.setServingsCount(req.getServingsCount());
        donation.setDescription(req.getDescription());
        donation.setPreparationDateTime(req.getPreparationDateTime() != null ? req.getPreparationDateTime() : LocalDateTime.now());
        donation.setExpiryDateTime(req.getExpiryDateTime());
        donation.setFoodCondition(req.getFoodCondition());
        donation.setPickupAddress(req.getPickupAddress());
        donation.setPickupCity(req.getPickupCity());
        donation.setPickupDate(req.getPickupDate());
        donation.setPickupTime(req.getPickupTime());
        donation.setInstructions(req.getInstructions());
        donation.setImageUrl(req.getImageUrl());
        donation.setStatus(DonationStatus.AVAILABLE);

        FoodDonation saved = donationRepository.save(donation);

        // Notify NGOs
        notificationService.sendNotificationToRole(
                Role.ROLE_NGO,
                "New Food Donation Available",
                "New donation '" + saved.getFoodName() + "' (" + saved.getQuantity() + " " + saved.getQuantityUnit() + ") is now available in " + saved.getPickupCity() + ".",
                NotificationType.DONATION_CREATED,
                "/ngo/browse"
        );

        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public DonationDto getDonationById(Long id) {
        FoodDonation d = donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + id));
        return mapToDto(d);
    }

    @Transactional(readOnly = true)
    public List<DonationDto> getMyDonations(Long donorUserId) {
        return donationRepository.findByDonorIdOrderByCreatedAtDesc(donorUserId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<DonationDto> getAvailableDonations(String search, DonationCategory category, FoodType foodType, String city) {
        LocalDateTime now = LocalDateTime.now();
        List<FoodDonation> list = donationRepository.findByStatusAndExpiryDateTimeAfterOrderByCreatedAtDesc(DonationStatus.AVAILABLE, now);

        return list.stream()
                .filter(d -> {
                    if (search != null && !search.trim().isEmpty()) {
                        String s = search.trim().toLowerCase();
                        boolean matchName = d.getFoodName().toLowerCase().contains(s);
                        boolean matchDesc = d.getDescription() != null && d.getDescription().toLowerCase().contains(s);
                        boolean matchCity = d.getPickupCity().toLowerCase().contains(s);
                        if (!matchName && !matchDesc && !matchCity) return false;
                    }
                    if (category != null && d.getCategory() != category) {
                        return false;
                    }
                    if (foodType != null && d.getFoodType() != foodType) {
                        return false;
                    }
                    if (city != null && !city.trim().isEmpty()) {
                        if (!d.getPickupCity().equalsIgnoreCase(city.trim())) return false;
                    }
                    return true;
                })
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<DonationDto> getAllDonations(DonationStatus status) {
        List<FoodDonation> list;
        if (status != null) {
            list = donationRepository.findByStatusOrderByCreatedAtDesc(status);
        } else {
            list = donationRepository.findAll();
            list.sort((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()));
        }
        return list.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public DonationDto updateDonation(Long id, CreateDonationRequest req, Long currentUserId, boolean isAdmin) {
        FoodDonation d = donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + id));

        if (!isAdmin && !d.getDonor().getId().equals(currentUserId)) {
            throw new UnauthorizedException("You are not authorized to update this donation.");
        }

        if (d.getStatus() != DonationStatus.AVAILABLE && d.getStatus() != DonationStatus.REQUESTED) {
            throw new BadRequestException("Cannot edit a donation that has already been accepted or is in transit.");
        }

        d.setFoodName(req.getFoodName());
        d.setCategory(req.getCategory());
        d.setFoodType(req.getFoodType());
        d.setQuantity(req.getQuantity());
        d.setQuantityUnit(req.getQuantityUnit());
        d.setServingsCount(req.getServingsCount());
        d.setDescription(req.getDescription());
        d.setPreparationDateTime(req.getPreparationDateTime());
        d.setExpiryDateTime(req.getExpiryDateTime());
        d.setFoodCondition(req.getFoodCondition());
        d.setPickupAddress(req.getPickupAddress());
        d.setPickupCity(req.getPickupCity());
        d.setPickupDate(req.getPickupDate());
        d.setPickupTime(req.getPickupTime());
        d.setInstructions(req.getInstructions());
        if (req.getImageUrl() != null) {
            d.setImageUrl(req.getImageUrl());
        }

        return mapToDto(donationRepository.save(d));
    }

    @Transactional
    public void cancelDonation(Long id, Long currentUserId, boolean isAdmin) {
        FoodDonation d = donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + id));

        if (!isAdmin && !d.getDonor().getId().equals(currentUserId)) {
            throw new UnauthorizedException("You are not authorized to cancel this donation.");
        }

        if (d.getStatus() == DonationStatus.COMPLETED || d.getStatus() == DonationStatus.DELIVERED) {
            throw new BadRequestException("Cannot cancel a donation that is already delivered or completed.");
        }

        d.setStatus(DonationStatus.CANCELLED);
        donationRepository.save(d);

        // Cancel any pending requests
        requestRepository.findByDonationOrderByRequestedAtDesc(d).forEach(r -> {
            if (r.getStatus() == RequestStatus.PENDING) {
                r.setStatus(RequestStatus.CANCELLED);
                requestRepository.save(r);
                notificationService.sendNotification(
                        r.getNgo(),
                        "Donation Cancelled",
                        "The donation '" + d.getFoodName() + "' was cancelled by the donor.",
                        NotificationType.SYSTEM,
                        "/ngo/requests"
                );
            }
        });
    }

    @Transactional
    public void deleteDonation(Long id, Long currentUserId, boolean isAdmin) {
        FoodDonation d = donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + id));

        if (!isAdmin && !d.getDonor().getId().equals(currentUserId)) {
            throw new UnauthorizedException("You do not have permission to delete this donation.");
        }

        donationRepository.delete(d);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getDonorDashboardStats(Long donorUserId) {
        User donor = userRepository.findById(donorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        long total = donationRepository.countByDonor(donor);
        long active = donationRepository.countByDonorAndStatus(donor, DonationStatus.AVAILABLE)
                + donationRepository.countByDonorAndStatus(donor, DonationStatus.REQUESTED)
                + donationRepository.countByDonorAndStatus(donor, DonationStatus.ACCEPTED)
                + donationRepository.countByDonorAndStatus(donor, DonationStatus.PICKUP_SCHEDULED)
                + donationRepository.countByDonorAndStatus(donor, DonationStatus.PICKED_UP);
        long pendingRequests = requestRepository.findByDonationDonorIdOrderByRequestedAtDesc(donorUserId)
                .stream().filter(r -> r.getStatus() == RequestStatus.PENDING).count();
        long accepted = donationRepository.countByDonorAndStatus(donor, DonationStatus.ACCEPTED)
                + donationRepository.countByDonorAndStatus(donor, DonationStatus.PICKUP_SCHEDULED);
        long completed = donationRepository.countByDonorAndStatus(donor, DonationStatus.COMPLETED);
        long expired = donationRepository.countByDonorAndStatus(donor, DonationStatus.EXPIRED);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalDonations", total);
        stats.put("activeDonations", active);
        stats.put("pendingRequests", pendingRequests);
        stats.put("acceptedDonations", accepted);
        stats.put("completedDonations", completed);
        stats.put("expiredDonations", expired);
        return stats;
    }

    public DonationDto mapToDto(FoodDonation d) {
        DonationDto dto = new DonationDto();
        dto.setId(d.getId());
        dto.setDonorId(d.getDonor().getId());
        dto.setDonorName(d.getDonor().getFullName());
        dto.setDonorPhone(d.getDonor().getPhone());

        donorProfileRepository.findByUserId(d.getDonor().getId()).ifPresent(p -> {
            dto.setDonorOrganization(p.getOrganizationName());
        });
        if (dto.getDonorOrganization() == null) {
            dto.setDonorOrganization(d.getDonor().getFullName());
        }

        dto.setFoodName(d.getFoodName());
        dto.setCategory(d.getCategory());
        dto.setFoodType(d.getFoodType());
        dto.setQuantity(d.getQuantity());
        dto.setQuantityUnit(d.getQuantityUnit());
        dto.setServingsCount(d.getServingsCount());
        dto.setDescription(d.getDescription());
        dto.setPreparationDateTime(d.getPreparationDateTime());
        dto.setExpiryDateTime(d.getExpiryDateTime());
        dto.setFoodCondition(d.getFoodCondition());
        dto.setPickupAddress(d.getPickupAddress());
        dto.setPickupCity(d.getPickupCity());
        dto.setPickupDate(d.getPickupDate());
        dto.setPickupTime(d.getPickupTime());
        dto.setInstructions(d.getInstructions());
        dto.setImageUrl(d.getImageUrl());
        dto.setStatus(d.getStatus());
        dto.setCreatedAt(d.getCreatedAt());
        dto.setUpdatedAt(d.getUpdatedAt());

        // Check active pickup task / request if any
        pickupTaskRepository.findByDonationId(d.getId()).ifPresent(pt -> {
            dto.setActivePickupTaskId(pt.getId());
            if (pt.getVolunteer() != null) {
                dto.setPickupVolunteerName(pt.getVolunteer().getFullName());
            }
            if (pt.getAssignedNgo() != null) {
                dto.setAcceptedNgoName(pt.getAssignedNgo().getFullName());
            }
        });

        return dto;
    }
}
