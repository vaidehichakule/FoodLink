package org.foodlink.service;

import org.foodlink.entity.DonationStatus;
import org.foodlink.entity.FoodDonation;
import org.foodlink.entity.NotificationType;
import org.foodlink.repository.FoodDonationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
public class ExpirySchedulerService {

    private static final Logger log = LoggerFactory.getLogger(ExpirySchedulerService.class);

    private final FoodDonationRepository donationRepository;
    private final NotificationService notificationService;

    public ExpirySchedulerService(FoodDonationRepository donationRepository,
                                  NotificationService notificationService) {
        this.donationRepository = donationRepository;
        this.notificationService = notificationService;
    }

    @Scheduled(fixedRate = 30000) // Runs every 30 seconds
    @Transactional
    public void checkForExpiredDonations() {
        LocalDateTime now = LocalDateTime.now();
        List<DonationStatus> activeStatuses = Arrays.asList(DonationStatus.AVAILABLE, DonationStatus.REQUESTED);
        List<FoodDonation> expiredCandidates = donationRepository.findByStatusInAndExpiryDateTimeBefore(activeStatuses, now);

        if (!expiredCandidates.isEmpty()) {
            log.info("Found {} donations that have passed expiry time. Updating to EXPIRED...", expiredCandidates.size());
            for (FoodDonation d : expiredCandidates) {
                d.setStatus(DonationStatus.EXPIRED);
                donationRepository.save(d);

                notificationService.sendNotification(
                        d.getDonor(),
                        "Donation Expired",
                        "Your food donation '" + d.getFoodName() + "' has reached its expiry time and is now marked as EXPIRED.",
                        NotificationType.DONATION_EXPIRED,
                        "/donor/donations"
                );
            }
        }
    }
}
