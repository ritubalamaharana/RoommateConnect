package com.roommateconnect.repository;

import com.roommateconnect.entity.PasswordResetToken;
import com.roommateconnect.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByTokenHash(String tokenHash);

    boolean existsByUserAndCreatedAtAfter(User user, LocalDateTime after);
}