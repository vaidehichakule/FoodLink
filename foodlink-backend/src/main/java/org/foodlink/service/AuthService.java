package org.foodlink.service;

import org.foodlink.dto.AuthRequest;
import org.foodlink.dto.AuthResponse;
import org.foodlink.dto.RegisterRequest;
import org.foodlink.dto.UserDto;
import org.foodlink.entity.*;
import org.foodlink.exception.BadRequestException;
import org.foodlink.exception.ResourceNotFoundException;
import org.foodlink.exception.UnauthorizedException;
import org.foodlink.repository.DonorProfileRepository;
import org.foodlink.repository.NgoProfileRepository;
import org.foodlink.repository.UserRepository;
import org.foodlink.repository.VolunteerProfileRepository;
import org.foodlink.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final NotificationService notificationService;

    public AuthService(UserRepository userRepository,
                       DonorProfileRepository donorProfileRepository,
                       NgoProfileRepository ngoProfileRepository,
                       VolunteerProfileRepository volunteerProfileRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtTokenProvider tokenProvider,
                       NotificationService notificationService) {
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.notificationService = notificationService;
    }

    @Transactional
    public AuthResponse login(AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = tokenProvider.generateToken(authentication);

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new UnauthorizedException("Your account has been deactivated. Please contact administrator.");
        }

        String orgName = resolveOrganizationName(user);
        boolean isVerified = checkIsVerified(user);

        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getRole(),
                user.getStatus(),
                orgName,
                isVerified
        );
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (req.getRole() == Role.ROLE_ADMIN) {
            throw new BadRequestException("Admin accounts cannot be registered publicly.");
        }

        if (userRepository.existsByEmail(req.getEmail())) {
            throw new BadRequestException("An account with email " + req.getEmail() + " already exists.");
        }

        User user = new User();
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setFullName(req.getFullName());
        user.setPhone(req.getPhone());
        user.setRole(req.getRole());

        // NGOs require admin verification
        if (req.getRole() == Role.ROLE_NGO) {
            user.setStatus(UserStatus.PENDING_VERIFICATION);
        } else {
            user.setStatus(UserStatus.ACTIVE);
        }

        user = userRepository.save(user);

        String orgName = req.getFullName();
        boolean isVerified = true;

        if (req.getRole() == Role.ROLE_DONOR) {
            DonorProfile donor = new DonorProfile(
                    user,
                    req.getOrganizationName() != null ? req.getOrganizationName() : req.getFullName(),
                    req.getDonorType() != null ? req.getDonorType() : "INDIVIDUAL",
                    req.getAddress(),
                    req.getCity(),
                    req.getFullName()
            );
            donorProfileRepository.save(donor);
            orgName = donor.getOrganizationName();
        } else if (req.getRole() == Role.ROLE_NGO) {
            NgoProfile ngo = new NgoProfile(
                    user,
                    req.getNgoName() != null ? req.getNgoName() : req.getFullName(),
                    req.getRegistrationNumber() != null ? req.getRegistrationNumber() : "REG-PENDING",
                    req.getFullName(),
                    req.getPhone(),
                    req.getAddress(),
                    req.getCity(),
                    req.getDescription()
            );
            ngo.setVerified(false);
            ngoProfileRepository.save(ngo);
            orgName = ngo.getNgoName();
            isVerified = false;

            // Notify admin
            notificationService.sendNotificationToRole(
                    Role.ROLE_ADMIN,
                    "New NGO Registered",
                    "NGO '" + ngo.getNgoName() + "' has registered and is pending verification.",
                    NotificationType.SYSTEM,
                    "/admin/ngos"
            );
        } else if (req.getRole() == Role.ROLE_VOLUNTEER) {
            VolunteerProfile volunteer = new VolunteerProfile(
                    user,
                    req.getFullName(),
                    req.getPhone(),
                    req.getVehicleType() != null ? req.getVehicleType() : "BIKE",
                    req.getCity()
            );
            volunteerProfileRepository.save(volunteer);
            orgName = req.getFullName();
        }

        // Welcome notification
        notificationService.sendNotification(
                user,
                "Welcome to FoodLink!",
                "Thank you for joining our mission to eliminate food waste and feed those in need.",
                NotificationType.SYSTEM,
                "/dashboard"
        );

        // Auto authenticate to generate JWT
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword())
        );
        String token = tokenProvider.generateToken(authentication);

        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getRole(),
                user.getStatus(),
                orgName,
                isVerified
        );
    }

    private String resolveOrganizationName(User user) {
        if (user.getRole() == Role.ROLE_DONOR) {
            return donorProfileRepository.findByUserId(user.getId())
                    .map(DonorProfile::getOrganizationName)
                    .orElse(user.getFullName());
        } else if (user.getRole() == Role.ROLE_NGO) {
            return ngoProfileRepository.findByUserId(user.getId())
                    .map(NgoProfile::getNgoName)
                    .orElse(user.getFullName());
        }
        return user.getFullName();
    }

    private boolean checkIsVerified(User user) {
        if (user.getRole() == Role.ROLE_NGO) {
            return ngoProfileRepository.findByUserId(user.getId())
                    .map(NgoProfile::isVerified)
                    .orElse(false);
        }
        return true;
    }
}
