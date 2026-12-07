package org.foodlink.service;

import org.foodlink.entity.*;
import org.foodlink.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DataInitializerService implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializerService.class);

    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final FoodDonationRepository donationRepository;
    private final DonationRequestRepository requestRepository;
    private final PickupTaskRepository pickupTaskRepository;
    private final NotificationRepository notificationRepository;
    private final NgoRequirementRepository ngoRequirementRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializerService(UserRepository userRepository,
                                  DonorProfileRepository donorProfileRepository,
                                  NgoProfileRepository ngoProfileRepository,
                                  VolunteerProfileRepository volunteerProfileRepository,
                                  FoodDonationRepository donationRepository,
                                  DonationRequestRepository requestRepository,
                                  PickupTaskRepository pickupTaskRepository,
                                  NotificationRepository notificationRepository,
                                  NgoRequirementRepository ngoRequirementRepository,
                                  PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.donationRepository = donationRepository;
        this.requestRepository = requestRepository;
        this.pickupTaskRepository = pickupTaskRepository;
        this.notificationRepository = notificationRepository;
        this.ngoRequirementRepository = ngoRequirementRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database users already initialized. Checking fresh donations and NGO requirements...");
            ensureNgoRequirements();
            ensureFreshAvailableDonations();
            return;
        }

        log.info("Starting FoodLink demo data seeding...");

        String defaultPass = passwordEncoder.encode("Password@123");

        // 1. ADMIN
        User admin = new User("admin@foodlink.org", defaultPass, "FoodLink Admin", "+1 555-0100", Role.ROLE_ADMIN, UserStatus.ACTIVE);
        userRepository.save(admin);

        // 2. DONORS
        User donor1User = new User("donor1@foodlink.org", defaultPass, "Chef Marco Rossi", "+1 555-0201", Role.ROLE_DONOR, UserStatus.ACTIVE);
        userRepository.save(donor1User);
        DonorProfile donor1Profile = new DonorProfile(donor1User, "Grand Plaza Hotel & Banquet", "HOTEL", "100 Grand Ave, Downtown", "Metropolis", "Chef Marco Rossi");
        donorProfileRepository.save(donor1Profile);

        User donor2User = new User("donor2@foodlink.org", defaultPass, "Anita Sharma", "+1 555-0202", Role.ROLE_DONOR, UserStatus.ACTIVE);
        userRepository.save(donor2User);
        DonorProfile donor2Profile = new DonorProfile(donor2User, "Spice Route Restaurant", "RESTAURANT", "45 Curry Street, Uptown", "Metropolis", "Anita Sharma");
        donorProfileRepository.save(donor2Profile);

        User donor3User = new User("donor3@foodlink.org", defaultPass, "Robert Sterling", "+1 555-0203", Role.ROLE_DONOR, UserStatus.ACTIVE);
        userRepository.save(donor3User);
        DonorProfile donor3Profile = new DonorProfile(donor3User, "Apex Catering Co.", "CATERER", "88 Industrial Blvd", "Metropolis", "Robert Sterling");
        donorProfileRepository.save(donor3Profile);

        // 3. NGOs
        User ngo1User = new User("ngo1@foodlink.org", defaultPass, "Elena Vance", "+1 555-0301", Role.ROLE_NGO, UserStatus.ACTIVE);
        userRepository.save(ngo1User);
        NgoProfile ngo1Profile = new NgoProfile(ngo1User, "Hope Food Bank & Relief", "NGO-REG-2023-8891", "Elena Vance", "+1 555-0301", "72 Charity Lane", "Metropolis", "Dedicated to distributing nutritious surplus meals to families and community shelters.");
        ngo1Profile.setVerified(true);
        ngoProfileRepository.save(ngo1Profile);

        User ngo2User = new User("ngo2@foodlink.org", defaultPass, "James Wilson", "+1 555-0302", Role.ROLE_NGO, UserStatus.ACTIVE);
        userRepository.save(ngo2User);
        NgoProfile ngo2Profile = new NgoProfile(ngo2User, "FeedTheHungry Foundation", "NGO-REG-2021-4412", "James Wilson", "+1 555-0302", "150 Sunshine Drive", "Metropolis", "Operating daily soup kitchens and student food pantry networks across the city.");
        ngo2Profile.setVerified(true);
        ngoProfileRepository.save(ngo2Profile);

        User ngo3User = new User("ngo3@foodlink.org", defaultPass, "Clara Oswald", "+1 555-0303", Role.ROLE_NGO, UserStatus.PENDING_VERIFICATION);
        userRepository.save(ngo3User);
        NgoProfile ngo3Profile = new NgoProfile(ngo3User, "City Hope Youth Center", "NGO-REG-2026-9930", "Clara Oswald", "+1 555-0303", "300 Youth Way", "Metropolis", "Provides evening meals and mentorship for homeless youth.");
        ngo3Profile.setVerified(false);
        ngoProfileRepository.save(ngo3Profile);

        // 4. VOLUNTEERS
        User vol1User = new User("volunteer1@foodlink.org", defaultPass, "David Miller", "+1 555-0401", Role.ROLE_VOLUNTEER, UserStatus.ACTIVE);
        userRepository.save(vol1User);
        VolunteerProfile vol1Profile = new VolunteerProfile(vol1User, "David Miller", "+1 555-0401", "VAN", "Metropolis");
        vol1Profile.setTotalDeliveries(14);
        volunteerProfileRepository.save(vol1Profile);

        User vol2User = new User("volunteer2@foodlink.org", defaultPass, "Sarah Jenkins", "+1 555-0402", Role.ROLE_VOLUNTEER, UserStatus.ACTIVE);
        userRepository.save(vol2User);
        VolunteerProfile vol2Profile = new VolunteerProfile(vol2User, "Sarah Jenkins", "+1 555-0402", "CAR", "Metropolis");
        vol2Profile.setTotalDeliveries(9);
        volunteerProfileRepository.save(vol2Profile);

        // 5. SEED NGO REQUIREMENTS
        createNgoRequirement(ngo1User, "COOKED_MEALS,BAKERY,FRUITS_VEGETABLES", "ANY", 50, "Metropolis", "Downtown", "HIGH", "Evening community dinner distribution for 50-60 shelter guests.");
        createNgoRequirement(ngo2User, "COOKED_MEALS,PACKAGED_FOOD,DAIRY", "VEGETARIAN", 40, "Metropolis", "Sunshine Drive", "CRITICAL", "Daily student food pantry and youth center meal program.");

        // 6. FOOD DONATIONS
        LocalDateTime now = LocalDateTime.now();

        // Seed fresh available donations
        seedFreshAvailableBatch(donor1User, donor2User, donor3User, now);

        // Seed some past completed and in-progress tasks for rich stats
        FoodDonation d4 = new FoodDonation();
        d4.setDonor(donor1User);
        d4.setFoodName("Herb Roast Chicken with Steamed Vegetables");
        d4.setCategory(DonationCategory.COOKED_MEALS);
        d4.setFoodType(FoodType.NON_VEGETARIAN);
        d4.setQuantity(22.0);
        d4.setQuantityUnit("kg");
        d4.setServingsCount(60);
        d4.setDescription("Gourmet seasoned chicken breast served with steamed broccoli and carrot medleys.");
        d4.setPreparationDateTime(now.minusHours(3));
        d4.setExpiryDateTime(now.plusHours(12));
        d4.setFoodCondition(FoodCondition.FRESH_HOT);
        d4.setPickupAddress("100 Grand Ave, Downtown");
        d4.setPickupCity("Metropolis");
        d4.setPickupDate("Today");
        d4.setPickupTime("4:30 PM");
        d4.setInstructions("Packed in large insulated containers.");
        d4.setImageUrl("https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600&auto=format&fit=crop");
        d4.setStatus(DonationStatus.PICKUP_SCHEDULED);
        donationRepository.save(d4);

        DonationRequest req2 = new DonationRequest(d4, ngo2User, 22.0, "For our evening homeless shelter program.");
        req2.setStatus(RequestStatus.ACCEPTED);
        req2.setRespondedAt(now.minusMinutes(40));
        requestRepository.save(req2);

        PickupTask task1 = new PickupTask(d4, vol1User, ngo2User);
        task1.setStatus(TaskStatus.ACCEPTED);
        task1.setPickupNotes("Volunteer accepted task. En route to Grand Plaza Hotel.");
        pickupTaskRepository.save(task1);

        // Donation 5: COMPLETED
        FoodDonation d5 = new FoodDonation();
        d5.setDonor(donor3User);
        d5.setFoodName("Assorted Fresh Organic Fruit Crates");
        d5.setCategory(DonationCategory.FRUITS_VEGETABLES);
        d5.setFoodType(FoodType.VEGAN);
        d5.setQuantity(40.0);
        d5.setQuantityUnit("kg");
        d5.setServingsCount(80);
        d5.setDescription("Fresh apples, oranges, and bananas from an organic exhibition.");
        d5.setPreparationDateTime(now.minusDays(1));
        d5.setExpiryDateTime(now.plusDays(3));
        d5.setFoodCondition(FoodCondition.AMBIENT);
        d5.setPickupAddress("88 Industrial Blvd");
        d5.setPickupCity("Metropolis");
        d5.setPickupDate("Yesterday");
        d5.setPickupTime("11:00 AM");
        d5.setStatus(DonationStatus.COMPLETED);
        donationRepository.save(d5);

        DonationRequest req3 = new DonationRequest(d5, ngo1User, 40.0, "Greatly needed for children's morning snack program.");
        req3.setStatus(RequestStatus.ACCEPTED);
        req3.setRespondedAt(now.minusHours(20));
        requestRepository.save(req3);

        PickupTask task2 = new PickupTask(d5, vol2User, ngo1User);
        task2.setStatus(TaskStatus.COMPLETED);
        task2.setCollectedAt(now.minusHours(18));
        task2.setDeliveredAt(now.minusHours(16));
        task2.setCompletedAt(now.minusHours(15));
        task2.setPickupNotes("Picked up 4 crates cleanly.");
        task2.setDeliveryNotes("Delivered to Hope Relief warehouse, signed by Elena Vance.");
        pickupTaskRepository.save(task2);

        // 7. NOTIFICATIONS
        notificationRepository.save(new Notification(donor1User, "New Request Received", "NGO Hope Food Bank requested 20 kg of 'Vegetable Dum Biryani'.", NotificationType.REQUEST_RECEIVED, "/donor/requests"));
        notificationRepository.save(new Notification(ngo1User, "New Donation Available", "Fresh Dum Biryani is available for request in Metropolis.", NotificationType.DONATION_CREATED, "/ngo/browse"));
        notificationRepository.save(new Notification(vol1User, "Pickup Task Accepted", "You accepted pickup task for 'Herb Roast Chicken' at Grand Plaza Hotel.", NotificationType.PICKUP_ASSIGNED, "/volunteer/tasks"));
        notificationRepository.save(new Notification(admin, "New NGO Awaiting Verification", "City Hope Youth Center has registered and requires document review.", NotificationType.SYSTEM, "/admin/ngos"));

        log.info("FoodLink demo data successfully seeded!");
    }

    private void ensureNgoRequirements() {
        userRepository.findByEmail("ngo1@foodlink.org").ifPresent(ngo1 -> {
            if (!ngoRequirementRepository.existsByNgoUserId(ngo1.getId())) {
                createNgoRequirement(ngo1, "COOKED_MEALS,BAKERY,FRUITS_VEGETABLES", "ANY", 50, "Metropolis", "Downtown", "HIGH", "Evening community dinner distribution for 50-60 shelter guests.");
            }
        });

        userRepository.findByEmail("ngo2@foodlink.org").ifPresent(ngo2 -> {
            if (!ngoRequirementRepository.existsByNgoUserId(ngo2.getId())) {
                createNgoRequirement(ngo2, "COOKED_MEALS,PACKAGED_FOOD,DAIRY", "VEGETARIAN", 40, "Metropolis", "Sunshine Drive", "CRITICAL", "Daily student food pantry and youth center meal program.");
            }
        });
    }

    private void ensureFreshAvailableDonations() {
        LocalDateTime now = LocalDateTime.now();
        List<FoodDonation> active = donationRepository.findByStatusAndExpiryDateTimeAfterOrderByCreatedAtDesc(DonationStatus.AVAILABLE, now);

        if (active.size() < 4) {
            log.info("Fewer than 4 active available donations found (currently {}). Seeding fresh active donations...", active.size());
            User donor1 = userRepository.findByEmail("donor1@foodlink.org").orElse(null);
            User donor2 = userRepository.findByEmail("donor2@foodlink.org").orElse(null);
            User donor3 = userRepository.findByEmail("donor3@foodlink.org").orElse(null);

            if (donor1 != null && donor2 != null && donor3 != null) {
                seedFreshAvailableBatch(donor1, donor2, donor3, now);
            }
        }
    }

    private void seedFreshAvailableBatch(User donor1, User donor2, User donor3, LocalDateTime now) {
        // 1. High Urgency Cooked Meal (Biryani - 7h expiry)
        FoodDonation d1 = new FoodDonation();
        d1.setDonor(donor1);
        d1.setFoodName("Vegetable Dum Biryani & Cucumber Raita");
        d1.setCategory(DonationCategory.COOKED_MEALS);
        d1.setFoodType(FoodType.VEGETARIAN);
        d1.setQuantity(20.0);
        d1.setQuantityUnit("kg");
        d1.setServingsCount(50);
        d1.setDescription("Freshly cooked fragrant basmati rice biryani with garden vegetables and mint raita, prepared for a corporate event luncheon.");
        d1.setPreparationDateTime(now.minusHours(2));
        d1.setExpiryDateTime(now.plusHours(7));
        d1.setFoodCondition(FoodCondition.FRESH_HOT);
        d1.setPickupAddress("100 Grand Ave, Downtown");
        d1.setPickupCity("Metropolis");
        d1.setPickupDate("Today");
        d1.setPickupTime("2:00 PM - 5:00 PM");
        d1.setInstructions("Loading dock B. Insulated carriers available for easy vehicle loading.");
        d1.setImageUrl("https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop");
        d1.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d1);

        // 2. High Urgency North Indian Feast (5h expiry - Urgent Rescue)
        FoodDonation d2 = new FoodDonation();
        d2.setDonor(donor2);
        d2.setFoodName("Paneer Butter Masala & Soft Whole-Wheat Rotis");
        d2.setCategory(DonationCategory.COOKED_MEALS);
        d2.setFoodType(FoodType.VEGETARIAN);
        d2.setQuantity(18.0);
        d2.setQuantityUnit("kg");
        d2.setServingsCount(45);
        d2.setDescription("Fresh cottage cheese in creamy spiced tomato gravy with 90 freshly made tandoor rotis, packed in food-grade aluminum chafing trays.");
        d2.setPreparationDateTime(now.minusHours(3));
        d2.setExpiryDateTime(now.plusHours(5));
        d2.setFoodCondition(FoodCondition.FRESH_HOT);
        d2.setPickupAddress("45 Curry Street, Uptown");
        d2.setPickupCity("Metropolis");
        d2.setPickupDate("Today");
        d2.setPickupTime("3:30 PM");
        d2.setInstructions("Use restaurant kitchen side entrance. Ring bell #2.");
        d2.setImageUrl("https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop");
        d2.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d2);

        // 3. Bakery surplus (24h expiry)
        FoodDonation d3 = new FoodDonation();
        d3.setDonor(donor3);
        d3.setFoodName("Artisan Sourdough Loaves & Butter Croissants");
        d3.setCategory(DonationCategory.BAKERY);
        d3.setFoodType(FoodType.VEGETARIAN);
        d3.setQuantity(35.0);
        d3.setQuantityUnit("packets");
        d3.setServingsCount(40);
        d3.setDescription("Fresh surplus morning bake: whole-wheat country loaves, baguettes, and assorted French croissants.");
        d3.setPreparationDateTime(now.minusHours(4));
        d3.setExpiryDateTime(now.plusHours(26));
        d3.setFoodCondition(FoodCondition.AMBIENT);
        d3.setPickupAddress("88 Industrial Blvd, Suite 4");
        d3.setPickupCity("Metropolis");
        d3.setPickupDate("Today");
        d3.setPickupTime("1:00 PM - 6:00 PM");
        d3.setInstructions("Boxes are sealed and clearly labeled.");
        d3.setImageUrl("https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop");
        d3.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d3);

        // 4. Fresh Fruit Crates (48h expiry)
        FoodDonation d4 = new FoodDonation();
        d4.setDonor(donor1);
        d4.setFoodName("Organic Fruit Crates (Apples, Oranges & Bananas)");
        d4.setCategory(DonationCategory.FRUITS_VEGETABLES);
        d4.setFoodType(FoodType.VEGAN);
        d4.setQuantity(30.0);
        d4.setQuantityUnit("kg");
        d4.setServingsCount(60);
        d4.setDescription("Crates of ripe, crisp apples, Valencia oranges, and bananas from convention banquet hospitality tables.");
        d4.setPreparationDateTime(now.minusHours(6));
        d4.setExpiryDateTime(now.plusHours(48));
        d4.setFoodCondition(FoodCondition.AMBIENT);
        d4.setPickupAddress("100 Grand Ave, Downtown");
        d4.setPickupCity("Metropolis");
        d4.setPickupDate("Today");
        d4.setPickupTime("Anytime before 8:00 PM");
        d4.setInstructions("Fruit crates stacked in refrigeration dock #1.");
        d4.setImageUrl("https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&auto=format&fit=crop");
        d4.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d4);

        // 5. Dairy & Yogurt (36h expiry)
        FoodDonation d5 = new FoodDonation();
        d5.setDonor(donor2);
        d5.setFoodName("Fresh Greek Yogurt & Packaged Milk Cartons");
        d5.setCategory(DonationCategory.DAIRY);
        d5.setFoodType(FoodType.VEGETARIAN);
        d5.setQuantity(25.0);
        d5.setQuantityUnit("liters");
        d5.setServingsCount(50);
        d5.setDescription("Unopened pasteurized whole milk cartons and individual natural Greek yogurt cups from breakfast buffet service.");
        d5.setPreparationDateTime(now.minusHours(5));
        d5.setExpiryDateTime(now.plusHours(36));
        d5.setFoodCondition(FoodCondition.CHILLED);
        d5.setPickupAddress("45 Curry Street, Uptown");
        d5.setPickupCity("Metropolis");
        d5.setPickupDate("Today");
        d5.setPickupTime("2:00 PM - 6:00 PM");
        d5.setInstructions("Cold chain maintained. Kept in walk-in cooler until pickup.");
        d5.setImageUrl("https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop");
        d5.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d5);

        log.info("Fresh active surplus donations successfully seeded!");
    }

    private void createNgoRequirement(User user, String categories, String foodType, int servings, String city, String area, String urgency, String notes) {
        NgoRequirement req = new NgoRequirement(user);
        req.setPreferredCategories(categories);
        req.setPreferredFoodType(foodType);
        req.setTargetServings(servings);
        req.setServingCity(city);
        req.setServingArea(area);
        req.setUrgencyLevel(urgency);
        req.setNotes(notes);
        req.setMaxDistanceKm(15);
        ngoRequirementRepository.save(req);
    }
}
