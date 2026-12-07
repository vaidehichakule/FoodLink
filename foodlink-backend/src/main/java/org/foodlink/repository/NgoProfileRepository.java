package org.foodlink.repository;

import org.foodlink.entity.NgoProfile;
import org.foodlink.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NgoProfileRepository extends JpaRepository<NgoProfile, Long> {
    Optional<NgoProfile> findByUser(User user);
    Optional<NgoProfile> findByUserId(Long userId);
    List<NgoProfile> findByIsVerified(boolean isVerified);
}
