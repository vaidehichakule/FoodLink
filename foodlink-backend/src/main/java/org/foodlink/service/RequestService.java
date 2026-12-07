package org.foodlink.service;

import org.foodlink.dto.CreateRequestDto;
import org.foodlink.dto.RequestDto;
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
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class RequestService {

    private final DonationRequestRepository requestRepository;
    private final FoodDonationRepository donationRepository;
    private final UserRepository userRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final PickupTaskRepository pickupTaskRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final NotificationService notificationService;

    public RequestService(DonationRequestRepository requestRepository,
                          FoodDonationRepository donationRepository,
                          UserRepository userRepository,
                          NgoProfileRepository ngoProfileRepository,
                          DonorProfileRepository donorProfileRepository,
                          PickupTaskRepository pickupTaskRepository,
                          VolunteerProfileRepository volunteerProfileRepository,
                          NotificationService notificationService) {
        this.requestRepository = requestRepository;
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.pickupTaskRepository = pickupTaskRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public RequestDto createRequest(CreateRequestDto req, Long ngoUserId) {
        User ngoUser = userRepository.findById(ngoUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (ngoUser.getRole() != Role.ROLE_NGO && ngoUser.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("Only NGOs can request food donations.");
        }

        FoodDonation donation = donationRepository.findById(req.getDonationId())
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found"));

        if (donation.getStatus() == DonationStatus.EXPIRED || donation.getExpiryDateTime().isBefore(LocalDateTime.now())) {
            donation.setStatus(DonationStatus.EXPIRED);
            donationRepository.save(donation);
            throw new BadRequestException("This food donation has expired and cannot be requested.");
        }

        if (donation.getStatus() != DonationStatus.AVAILABLE && donation.getStatus() != DonationStatus.REQUESTED) {
            throw new BadRequestException("This donation is no longer available (Status: " + donation.getStatus() + ").");
        }

        if (requestRepository.existsByDonationIdAndNgoIdAndStatus(donation.getId(), ngoUser.getId(), RequestStatus.PENDING)) {
            throw new BadRequestException("You already have an active pending request for this donation.");
        }

        DonationRequest request = new DonationRequest(donation, ngoUser, req.getRequestedQuantity(), req.getMessage());
        DonationRequest saved = requestRepository.save(request);

        // Update donation status to REQUESTED
        donation.setStatus(DonationStatus.REQUESTED);
        donationRepository.save(donation);

        // Get NGO profile name
        String ngoName = ngoProfileRepository.findByUserId(ngoUser.getId())
                .map(NgoProfile::getNgoName)
                .orElse(ngoUser.getFullName());

        // Notify Donor
        notificationService.sendNotification(
                donation.getDonor(),
                "New Request for Food Donation",
                "NGO '" + ngoName + "' requested " + req.getRequestedQuantity() + " " + donation.getQuantityUnit() + " of '" + donation.getFoodName() + "'.",
                NotificationType.REQUEST_RECEIVED,
                "/donor/requests"
        );

        return mapToDto(saved);
    }

    @Transactional
    public RequestDto acceptRequest(Long requestId, Long donorUserId, boolean isAdmin) {
        DonationRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        FoodDonation donation = req.getDonation();

        if (!isAdmin && !donation.getDonor().getId().equals(donorUserId)) {
            throw new UnauthorizedException("You are not authorized to accept this request.");
        }

        if (req.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("This request is already " + req.getStatus());
        }

        // Accept this request
        req.setStatus(RequestStatus.ACCEPTED);
        req.setRespondedAt(LocalDateTime.now());
        DonationRequest acceptedReq = requestRepository.save(req);

        // Reject other pending requests for this donation
        List<DonationRequest> allReqs = requestRepository.findByDonationOrderByRequestedAtDesc(donation);
        for (DonationRequest r : allReqs) {
            if (!r.getId().equals(requestId) && r.getStatus() == RequestStatus.PENDING) {
                r.setStatus(RequestStatus.REJECTED);
                r.setRespondedAt(LocalDateTime.now());
                requestRepository.save(r);
                notificationService.sendNotification(
                        r.getNgo(),
                        "Donation Request Update",
                        "Another request was accepted for '" + donation.getFoodName() + "'.",
                        NotificationType.REQUEST_REJECTED,
                        "/ngo/requests"
                );
            }
        }

        // Move donation to ACCEPTED / PICKUP_SCHEDULED
        donation.setStatus(DonationStatus.ACCEPTED);
        donationRepository.save(donation);

        // Auto-create PickupTask and assign an available volunteer if one exists
        PickupTask task = new PickupTask();
        task.setDonation(donation);
        task.setAssignedNgo(req.getNgo());
        task.setStatus(TaskStatus.ASSIGNED);

        // Find an available volunteer to assign
        List<VolunteerProfile> availableVolunteers = volunteerProfileRepository.findByIsAvailable(true);
        if (!availableVolunteers.isEmpty()) {
            task.setVolunteer(availableVolunteers.get(0).getUser());
        }

        PickupTask savedTask = pickupTaskRepository.save(task);

        // Notify NGO
        notificationService.sendNotification(
                req.getNgo(),
                "Donation Request Accepted!",
                "Your request for '" + donation.getFoodName() + "' was accepted by donor. Pickup is being coordinated.",
                NotificationType.REQUEST_ACCEPTED,
                "/ngo/requests"
        );

        // Notify Volunteer or Volunteer pool
        if (savedTask.getVolunteer() != null) {
            notificationService.sendNotification(
                    savedTask.getVolunteer(),
                    "New Pickup Task Assigned",
                    "Pickup assigned: Collect '" + donation.getFoodName() + "' from " + donation.getPickupAddress() + " and deliver to " + req.getNgo().getFullName(),
                    NotificationType.PICKUP_ASSIGNED,
                    "/volunteer/tasks"
            );
        } else {
            notificationService.sendNotificationToRole(
                    Role.ROLE_VOLUNTEER,
                    "New Pickup Task Available",
                    "New pickup available for '" + donation.getFoodName() + "'. Accept it in your tasks list.",
                    NotificationType.PICKUP_ASSIGNED,
                    "/volunteer/tasks"
            );
        }

        return mapToDto(acceptedReq);
    }

    @Transactional
    public RequestDto rejectRequest(Long requestId, Long donorUserId, boolean isAdmin) {
        DonationRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        FoodDonation donation = req.getDonation();

        if (!isAdmin && !donation.getDonor().getId().equals(donorUserId)) {
            throw new UnauthorizedException("You are not authorized to reject this request.");
        }

        if (req.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("This request is already " + req.getStatus());
        }

        req.setStatus(RequestStatus.REJECTED);
        req.setRespondedAt(LocalDateTime.now());
        DonationRequest rejected = requestRepository.save(req);

        // Check if there are other pending requests
        List<DonationRequest> remaining = requestRepository.findByDonationOrderByRequestedAtDesc(donation);
        boolean hasPending = remaining.stream().anyMatch(r -> r.getStatus() == RequestStatus.PENDING);
        if (!hasPending && donation.getStatus() == DonationStatus.REQUESTED) {
            donation.setStatus(DonationStatus.AVAILABLE);
            donationRepository.save(donation);
        }

        // Notify NGO
        notificationService.sendNotification(
                req.getNgo(),
                "Donation Request Declined",
                "Your request for '" + donation.getFoodName() + "' was declined by the donor.",
                NotificationType.REQUEST_REJECTED,
                "/ngo/requests"
        );

        return mapToDto(rejected);
    }

    @Transactional(readOnly = true)
    public List<RequestDto> getNgoRequests(Long ngoUserId, RequestStatus status) {
        List<DonationRequest> list = requestRepository.findByNgoIdOrderByRequestedAtDesc(ngoUserId);
        if (status != null) {
            list = list.stream().filter(r -> r.getStatus() == status).collect(Collectors.toList());
        }
        return list.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RequestDto> getDonorRequests(Long donorUserId) {
        return requestRepository.findByDonationDonorIdOrderByRequestedAtDesc(donorUserId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RequestDto> getAllRequests() {
        return requestRepository.findAll()
                .stream()
                .sorted((a, b) -> b.getRequestedAt().compareTo(a.getRequestedAt()))
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getNgoDashboardStats(Long ngoUserId) {
        User ngoUser = userRepository.findById(ngoUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        long availableFood = donationRepository.countByStatus(DonationStatus.AVAILABLE);
        long pendingRequests = requestRepository.countByNgoAndStatus(ngoUser, RequestStatus.PENDING);
        long acceptedDonations = requestRepository.countByNgoAndStatus(ngoUser, RequestStatus.ACCEPTED);
        long pendingPickups = pickupTaskRepository.findByAssignedNgoIdOrderByAssignedAtDesc(ngoUserId)
                .stream().filter(t -> t.getStatus() != TaskStatus.COMPLETED).count();
        long completed = pickupTaskRepository.findByAssignedNgoIdOrderByAssignedAtDesc(ngoUserId)
                .stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();

        double totalFoodReceived = pickupTaskRepository.findByAssignedNgoIdOrderByAssignedAtDesc(ngoUserId)
                .stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED)
                .mapToDouble(t -> t.getDonation().getQuantity()).sum();

        Map<String, Object> stats = new HashMap<>();
        stats.put("availableFood", availableFood);
        stats.put("pendingRequests", pendingRequests);
        stats.put("acceptedDonations", acceptedDonations);
        stats.put("pendingPickups", pendingPickups);
        stats.put("completedDonations", completed);
        stats.put("totalFoodReceived", totalFoodReceived);

        return stats;
    }

    public RequestDto mapToDto(DonationRequest r) {
        RequestDto dto = new RequestDto();
        dto.setId(r.getId());
        dto.setDonationId(r.getDonation().getId());
        dto.setFoodName(r.getDonation().getFoodName());
        dto.setTotalQuantity(r.getDonation().getQuantity());
        dto.setQuantityUnit(r.getDonation().getQuantityUnit());
        dto.setFoodCategory(r.getDonation().getCategory().name());
        dto.setPickupAddress(r.getDonation().getPickupAddress());
        dto.setPickupCity(r.getDonation().getPickupCity());

        dto.setDonorId(r.getDonation().getDonor().getId());
        dto.setDonorName(r.getDonation().getDonor().getFullName());

        donorProfileRepository.findByUserId(r.getDonation().getDonor().getId()).ifPresent(dp -> {
            dto.setDonorOrganization(dp.getOrganizationName());
        });
        if (dto.getDonorOrganization() == null) {
            dto.setDonorOrganization(r.getDonation().getDonor().getFullName());
        }

        dto.setNgoId(r.getNgo().getId());
        dto.setNgoName(r.getNgo().getFullName());
        ngoProfileRepository.findByUserId(r.getNgo().getId()).ifPresent(np -> {
            dto.setNgoName(np.getNgoName());
            dto.setNgoPhone(np.getPhone());
            dto.setNgoAddress(np.getAddress() + ", " + np.getCity());
        });

        dto.setRequestedQuantity(r.getRequestedQuantity());
        dto.setMessage(r.getMessage());
        dto.setStatus(r.getStatus());
        dto.setRequestedAt(r.getRequestedAt());
        dto.setRespondedAt(r.getRespondedAt());
        return dto;
    }
}
