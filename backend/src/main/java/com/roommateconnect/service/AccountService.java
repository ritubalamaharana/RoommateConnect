package com.roommateconnect.service;

import com.roommateconnect.entity.AccountStatus;
import com.roommateconnect.entity.Role;
import com.roommateconnect.entity.User;
import com.roommateconnect.exception.BadRequestException;
import com.roommateconnect.repository.RefreshTokenRepository;
import com.roommateconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final ActiveUserService activeUserService;
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public void updateName(Long userId, String fullName) {
        User user = activeUserService.loadActiveUser(userId);
        user.setFullName(fullName.trim());
        userRepository.save(user);
    }

    @Transactional
    public void changePassword(Long userId, String currentPassword, String newPassword) {
        User user = activeUserService.loadActiveUser(userId);
        checkPassword(user, currentPassword);
        if (passwordEncoder.matches(newPassword, user.getPasswordHash())) {
            throw new com.roommateconnect.exception.BadRequestException(
                    "New password cannot be the same as your current password");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        refreshTokenRepository.revokeAllForUser(userId);
    }

    @Transactional
    public void logoutAll(Long userId) {
        activeUserService.loadActiveUser(userId);
        refreshTokenRepository.revokeAllForUser(userId);
    }

    @Transactional
    public void deactivate(Long userId, String password) {
        User user = activeUserService.loadActiveUser(userId);
        checkPassword(user, password);
        if (user.getRoles().stream().anyMatch(r -> r.getRole() == Role.ADMIN)) {
            throw new BadRequestException("An admin account cannot be deactivated");
        }
        user.setAccountStatus(AccountStatus.SUSPENDED);
        userRepository.save(user);
        refreshTokenRepository.revokeAllForUser(userId);
    }

    private void checkPassword(User user, String password) {
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new BadRequestException("Password is incorrect");
        }
    }
}