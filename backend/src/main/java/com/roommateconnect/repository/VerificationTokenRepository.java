package com.roommateconnect.repository;

import com.roommateconnect.entity.User;
import com.roommateconnect.entity.VerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface VerificationTokenRepository extends JpaRepository<VerificationToken, Long> {

    Optional<VerificationToken> findByToken(String token);

    boolean existsByUserAndCreatedAtAfter(User user, LocalDateTime after);
}