package org.foodlink.repository;

import org.foodlink.entity.DonationRequest;
import org.foodlink.entity.FoodDonation;
import org.foodlink.entity.RequestStatus;
import org.foodlink.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DonationRequestRepository extends JpaRepository<DonationRequest, Long> {

    List<DonationRequest> findByDonationOrderByRequestedAtDesc(FoodDonation donation);

    List<DonationRequest> findByNgoOrderByRequestedAtDesc(User ngo);

    List<DonationRequest> findByNgoIdOrderByRequestedAtDesc(Long ngoId);

    List<DonationRequest> findByDonationDonorOrderByRequestedAtDesc(User donor);

    List<DonationRequest> findByDonationDonorIdOrderByRequestedAtDesc(Long donorId);

    long countByStatus(RequestStatus status);

    long countByNgo(User ngo);

    long countByNgoAndStatus(User ngo, RequestStatus status);

    boolean existsByDonationIdAndNgoIdAndStatus(Long donationId, Long ngoId, RequestStatus status);
}
