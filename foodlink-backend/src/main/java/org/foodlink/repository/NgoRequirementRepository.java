package org.foodlink.repository;

import org.foodlink.entity.NgoRequirement;
import org.foodlink.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NgoRequirementRepository extends JpaRepository<NgoRequirement, Long> {

    Optional<NgoRequirement> findByNgoUser(User ngoUser);

    Optional<NgoRequirement> findByNgoUserId(Long ngoUserId);

    boolean existsByNgoUserId(Long ngoUserId);
}
