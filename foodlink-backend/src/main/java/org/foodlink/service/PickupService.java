package org.foodlink.service;

import org.foodlink.dto.PickupTaskDto;
import org.foodlink.dto.UpdatePickupStatusDto;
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
public class PickupService {

    private final PickupTaskRepository pickupTaskRepository;
    private final FoodDonationRepository donationRepository;
    private final UserRepository userRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final NotificationService notificationService;

    public PickupService(PickupTaskRepository pickupTaskRepository,
                         FoodDonationRepository donationRepository,
                         UserRepository userRepository,
                         VolunteerProfileRepository volunteerProfileRepository,
                         DonorProfileRepository donorProfileRepository,
                         NgoProfileRepository ngoProfileRepository,
                         NotificationService notificationService) {
        this.pickupTaskRepository = pickupTaskRepository;
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<PickupTaskDto> getTasksForVolunteer(Long volunteerUserId) {
        // Returns tasks assigned to this volunteer + unassigned tasks
        List<PickupTask> assigned = pickupTaskRepository.findByVolunteerIdOrderByAssignedAtDesc(volunteerUserId);
        List<PickupTask> unassigned = pickupTaskRepository.findByVolunteerIsNullOrderByAssignedAtDesc();

        assigned.addAll(unassigned);
        return assigned.stream().distinct().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PickupTaskDto> getTasksForNgo(Long ngoUserId) {
        return pickupTaskRepository.findByAssignedNgoIdOrderByAssignedAtDesc(ngoUserId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PickupTaskDto> getAllTasks() {
        return pickupTaskRepository.findAll()
                .stream().sorted((a, b) -> b.getAssignedAt().compareTo(a.getAssignedAt()))
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PickupTaskDto getTaskById(Long id) {
        PickupTask task = pickupTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
        return mapToDto(task);
    }

    @Transactional
    public PickupTaskDto acceptTask(Long taskId, Long volunteerUserId) {
        PickupTask task = pickupTaskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        User volunteer = userRepository.findById(volunteerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found"));

        if (volunteer.getRole() != Role.ROLE_VOLUNTEER && volunteer.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("Only volunteers can accept pickup tasks.");
        }

        task.setVolunteer(volunteer);
        task.setStatus(TaskStatus.ACCEPTED);

        FoodDonation donation = task.getDonation();
        donation.setStatus(DonationStatus.PICKUP_SCHEDULED);
        donationRepository.save(donation);

        PickupTask saved = pickupTaskRepository.save(task);

        // Notify donor and NGO
        notificationService.sendNotification(
                donation.getDonor(),
                "Pickup Accepted by Volunteer",
                "Volunteer '" + volunteer.getFullName() + "' accepted pickup for '" + donation.getFoodName() + "'.",
                NotificationType.PICKUP_STATUS_UPDATED,
                "/donor/donations"
        );

        notificationService.sendNotification(
                task.getAssignedNgo(),
                "Volunteer Assigned to Pickup",
                "Volunteer '" + volunteer.getFullName() + "' is handling pickup for '" + donation.getFoodName() + "'.",
                NotificationType.PICKUP_STATUS_UPDATED,
                "/ngo/received"
        );

        return mapToDto(saved);
    }

    @Transactional
    public PickupTaskDto updateTaskStatus(Long taskId, UpdatePickupStatusDto req, Long volunteerUserId, boolean isAdmin) {
        PickupTask task = pickupTaskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (!isAdmin && (task.getVolunteer() == null || !task.getVolunteer().getId().equals(volunteerUserId))) {
            throw new UnauthorizedException("You are not authorized to update this task.");
        }

        TaskStatus newStatus = req.getStatus();
        task.setStatus(newStatus);
        if (req.getRemarks() != null) {
            task.setPickupNotes(req.getRemarks());
        }
        if (req.getProofImageUrl() != null) {
            task.setProofImageUrl(req.getProofImageUrl());
        }

        FoodDonation donation = task.getDonation();

        if (newStatus == TaskStatus.ON_THE_WAY) {
            notificationService.sendNotification(
                    donation.getDonor(),
                    "Volunteer On The Way",
                    "Volunteer is currently en route to collect '" + donation.getFoodName() + "'.",
                    NotificationType.PICKUP_STATUS_UPDATED,
                    "/donor/donations"
            );
        } else if (newStatus == TaskStatus.FOOD_COLLECTED) {
            task.setCollectedAt(LocalDateTime.now());
            donation.setStatus(DonationStatus.PICKED_UP);
            donationRepository.save(donation);

            notificationService.sendNotification(
                    donation.getDonor(),
                    "Food Collected Successfully",
                    "Volunteer has picked up '" + donation.getFoodName() + "' and is delivering to NGO.",
                    NotificationType.PICKUP_STATUS_UPDATED,
                    "/donor/donations"
            );
            notificationService.sendNotification(
                    task.getAssignedNgo(),
                    "Food Collected & In Transit",
                    "Volunteer has collected '" + donation.getFoodName() + "' and is on the way to your location.",
                    NotificationType.PICKUP_STATUS_UPDATED,
                    "/ngo/received"
            );
        } else if (newStatus == TaskStatus.DELIVERED) {
            task.setDeliveredAt(LocalDateTime.now());
            donation.setStatus(DonationStatus.DELIVERED);
            donationRepository.save(donation);

            notificationService.sendNotification(
                    task.getAssignedNgo(),
                    "Food Delivered! Please Confirm Receipt",
                    "Volunteer has delivered '" + donation.getFoodName() + "'. Please confirm food receipt in your dashboard.",
                    NotificationType.PICKUP_STATUS_UPDATED,
                    "/ngo/received"
            );
        } else if (newStatus == TaskStatus.COMPLETED) {
            completeTaskAndDonation(task, donation);
        }

        return mapToDto(pickupTaskRepository.save(task));
    }

    @Transactional
    public PickupTaskDto confirmReceiptByNgo(Long taskId, Long ngoUserId) {
        PickupTask task = pickupTaskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (!task.getAssignedNgo().getId().equals(ngoUserId)) {
            throw new UnauthorizedException("Only the recipient NGO can confirm food delivery.");
        }

        FoodDonation donation = task.getDonation();
        task.setStatus(TaskStatus.COMPLETED);
        task.setCompletedAt(LocalDateTime.now());
        task.setDeliveryNotes("Confirmed received by NGO: " + task.getAssignedNgo().getFullName());

        completeTaskAndDonation(task, donation);

        return mapToDto(pickupTaskRepository.save(task));
    }

    private void completeTaskAndDonation(PickupTask task, FoodDonation donation) {
        task.setStatus(TaskStatus.COMPLETED);
        if (task.getCompletedAt() == null) {
            task.setCompletedAt(LocalDateTime.now());
        }
        donation.setStatus(DonationStatus.COMPLETED);
        donationRepository.save(donation);

        // Update volunteer stats
        if (task.getVolunteer() != null) {
            volunteerProfileRepository.findByUserId(task.getVolunteer().getId()).ifPresent(vp -> {
                vp.setTotalDeliveries(vp.getTotalDeliveries() + 1);
                volunteerProfileRepository.save(vp);
            });
            notificationService.sendNotification(
                    task.getVolunteer(),
                    "Pickup Task Completed!",
                    "Thank you! Delivery for '" + donation.getFoodName() + "' was successfully completed.",
                    NotificationType.DONATION_COMPLETED,
                    "/volunteer/tasks"
            );
        }

        // Notify donor
        notificationService.sendNotification(
                donation.getDonor(),
                "Donation Completed!",
                "Your donation '" + donation.getFoodName() + "' was safely delivered and received by the NGO. Thank you for making a difference!",
                NotificationType.DONATION_COMPLETED,
                "/donor/donations"
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getVolunteerDashboardStats(Long volunteerUserId) {
        User volunteer = userRepository.findById(volunteerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        long availableTasks = pickupTaskRepository.findByVolunteerIsNullOrderByAssignedAtDesc().size();
        long assignedTasks = pickupTaskRepository.countByVolunteerAndStatus(volunteer, TaskStatus.ASSIGNED);
        long activeTasks = pickupTaskRepository.countByVolunteerAndStatus(volunteer, TaskStatus.ACCEPTED)
                + pickupTaskRepository.countByVolunteerAndStatus(volunteer, TaskStatus.ON_THE_WAY)
                + pickupTaskRepository.countByVolunteerAndStatus(volunteer, TaskStatus.FOOD_COLLECTED)
                + pickupTaskRepository.countByVolunteerAndStatus(volunteer, TaskStatus.DELIVERED);
        long completedTasks = pickupTaskRepository.countByVolunteerAndStatus(volunteer, TaskStatus.COMPLETED);

        Map<String, Object> map = new HashMap<>();
        map.put("availableTasks", availableTasks);
        map.put("assignedTasks", assignedTasks);
        map.put("activeTasks", activeTasks);
        map.put("completedTasks", completedTasks);
        return map;
    }

    public PickupTaskDto mapToDto(PickupTask t) {
        PickupTaskDto dto = new PickupTaskDto();
        dto.setId(t.getId());
        dto.setDonationId(t.getDonation().getId());
        dto.setFoodName(t.getDonation().getFoodName());
        dto.setQuantity(t.getDonation().getQuantity());
        dto.setQuantityUnit(t.getDonation().getQuantityUnit());
        dto.setServingsCount(t.getDonation().getServingsCount());
        dto.setInstructions(t.getDonation().getInstructions());

        dto.setDonorId(t.getDonation().getDonor().getId());
        dto.setDonorName(t.getDonation().getDonor().getFullName());
        dto.setDonorPhone(t.getDonation().getDonor().getPhone());
        dto.setPickupAddress(t.getDonation().getPickupAddress());
        dto.setPickupCity(t.getDonation().getPickupCity());

        donorProfileRepository.findByUserId(t.getDonation().getDonor().getId()).ifPresent(dp -> {
            dto.setDonorOrganization(dp.getOrganizationName());
        });
        if (dto.getDonorOrganization() == null) {
            dto.setDonorOrganization(t.getDonation().getDonor().getFullName());
        }

        dto.setNgoId(t.getAssignedNgo().getId());
        dto.setNgoName(t.getAssignedNgo().getFullName());
        dto.setNgoPhone(t.getAssignedNgo().getPhone());
        ngoProfileRepository.findByUserId(t.getAssignedNgo().getId()).ifPresent(np -> {
            dto.setNgoName(np.getNgoName());
            dto.setNgoPhone(np.getPhone());
            dto.setDeliveryAddress(np.getAddress());
            dto.setDeliveryCity(np.getCity());
        });

        if (t.getVolunteer() != null) {
            dto.setVolunteerId(t.getVolunteer().getId());
            dto.setVolunteerName(t.getVolunteer().getFullName());
            dto.setVolunteerPhone(t.getVolunteer().getPhone());
            volunteerProfileRepository.findByUserId(t.getVolunteer().getId()).ifPresent(vp -> {
                dto.setVolunteerVehicle(vp.getVehicleType());
            });
        }

        dto.setStatus(t.getStatus());
        dto.setScheduledPickupTime(t.getScheduledPickupTime());
        dto.setScheduledDeliveryTime(t.getScheduledDeliveryTime());
        dto.setPickupNotes(t.getPickupNotes());
        dto.setDeliveryNotes(t.getDeliveryNotes());
        dto.setProofImageUrl(t.getProofImageUrl());
        dto.setAssignedAt(t.getAssignedAt());
        dto.setCollectedAt(t.getCollectedAt());
        dto.setDeliveredAt(t.getDeliveredAt());
        dto.setCompletedAt(t.getCompletedAt());

        return dto;
    }
}
