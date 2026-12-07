package org.foodlink.repository;

import org.foodlink.entity.FoodDonation;
import org.foodlink.entity.PickupTask;
import org.foodlink.entity.TaskStatus;
import org.foodlink.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PickupTaskRepository extends JpaRepository<PickupTask, Long> {

    List<PickupTask> findByVolunteerOrderByAssignedAtDesc(User volunteer);

    List<PickupTask> findByVolunteerIdOrderByAssignedAtDesc(Long volunteerId);

    List<PickupTask> findByAssignedNgoOrderByAssignedAtDesc(User assignedNgo);

    List<PickupTask> findByAssignedNgoIdOrderByAssignedAtDesc(Long ngoId);

    List<PickupTask> findByDonationDonorOrderByAssignedAtDesc(User donor);

    List<PickupTask> findByDonationDonorIdOrderByAssignedAtDesc(Long donorId);

    Optional<PickupTask> findByDonation(FoodDonation donation);

    Optional<PickupTask> findByDonationId(Long donationId);

    List<PickupTask> findByVolunteerIsNullOrderByAssignedAtDesc();

    List<PickupTask> findByStatusOrderByAssignedAtDesc(TaskStatus status);

    long countByStatus(TaskStatus status);

    long countByVolunteer(User volunteer);

    long countByVolunteerAndStatus(User volunteer, TaskStatus status);
}
