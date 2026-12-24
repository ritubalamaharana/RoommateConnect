package com.roommateconnect.service;

import com.roommateconnect.entity.AccountStatus;
import com.roommateconnect.entity.PasswordResetToken;
import com.roommateconnect.entity.User;
import com.roommateconnect.exception.BadRequestException;
import com.roommateconnect.repository.PasswordResetTokenRepository;
import com.roommateconnect.repository.RefreshTokenRepository;
import com.roommateconnect.repository.UserRepository;
import com.roommateconnect.security.TokenUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Locale;

@Service
public class PasswordResetService {

    private final PasswordResetTokenRepository tokens;
    private final UserRepository users;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder encoder;
    private final EmailService emailService;
    private final String frontendUrl;

    public PasswordResetService(PasswordResetTokenRepository tokens, UserRepository users,
                                RefreshTokenRepository refreshTokens, PasswordEncoder encoder,
                                EmailService emailService,
                                @Value("${app.frontend-url}") String frontendUrl) {
        this.tokens = tokens;
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.encoder = encoder;
        this.emailService = emailService;
        this.frontendUrl = frontendUrl;
    }

    @Transactional
    public void request(String email) {
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        User user = users.findByEmail(email.trim().toLowerCase(Locale.ROOT))
                .filter(u -> u.getAccountStatus() == AccountStatus.ACTIVE)
                .orElseThrow(() -> new BadRequestException("No account found with this email"));

        if (tokens.existsByUserAndCreatedAtAfter(user, now.minusMinutes(2))) {
            throw new BadRequestException("A link was just sent. Please wait 2 minutes.");
        }

        String raw = TokenUtils.randomToken();
        PasswordResetToken token = new PasswordResetToken();
        token.setUser(user);
        token.setTokenHash(TokenUtils.sha256Hex(raw));
        token.setExpiresAt(now.plusMinutes(30));
        tokens.save(token);
        emailService.sendLink(user.getEmail(), user.getFullName(), "Reset your password",
                "This link works for 30 minutes.",
                frontendUrl + "/forgot-password?token=" + raw);
    }

    @Transactional
    public void reset(String raw, String newPassword) {
        PasswordResetToken token = tokens.findByTokenHash(TokenUtils.sha256Hex(raw.trim()))
                .filter(t -> !t.isUsed()
                        && t.getExpiresAt().isAfter(LocalDateTime.now(ZoneOffset.UTC)))
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset link"));

        User user = token.getUser();
        if (encoder.matches(newPassword, user.getPasswordHash())) {
            throw new BadRequestException("New password cannot be the same as your old password");
        }
        user.setPasswordHash(encoder.encode(newPassword));
        user.setEmailVerified(true);
        token.setUsed(true);
        users.saveAndFlush(user);
        refreshTokens.revokeAllForUser(user.getId());
    }
}