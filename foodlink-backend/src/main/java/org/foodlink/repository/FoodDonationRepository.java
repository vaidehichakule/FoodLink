package org.foodlink.repository;

import org.foodlink.entity.DonationCategory;
import org.foodlink.entity.DonationStatus;
import org.foodlink.entity.FoodDonation;
import org.foodlink.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface FoodDonationRepository extends JpaRepository<FoodDonation, Long> {

    List<FoodDonation> findByDonorOrderByCreatedAtDesc(User donor);

    List<FoodDonation> findByDonorIdOrderByCreatedAtDesc(Long donorId);

    List<FoodDonation> findByStatusOrderByCreatedAtDesc(DonationStatus status);

    List<FoodDonation> findByStatusAndExpiryDateTimeAfterOrderByCreatedAtDesc(DonationStatus status, LocalDateTime now);

    List<FoodDonation> findByStatusInAndExpiryDateTimeBefore(List<DonationStatus> statuses, LocalDateTime dateTime);

    long countByStatus(DonationStatus status);

    long countByDonor(User donor);

    long countByDonorAndStatus(User donor, DonationStatus status);

    @Query("SELECT SUM(d.quantity) FROM FoodDonation d WHERE d.status = org.foodlink.entity.DonationStatus.COMPLETED")
    Double sumCompletedQuantity();

    @Query("SELECT SUM(d.servingsCount) FROM FoodDonation d WHERE d.status = org.foodlink.entity.DonationStatus.COMPLETED")
    Long sumCompletedServings();

    @Query("SELECT d.category, COUNT(d) FROM FoodDonation d GROUP BY d.category")
    List<Object[]> countDonationsByCategory();

    @Query("SELECT d.status, COUNT(d) FROM FoodDonation d GROUP BY d.status")
    List<Object[]> countDonationsByStatus();
}
