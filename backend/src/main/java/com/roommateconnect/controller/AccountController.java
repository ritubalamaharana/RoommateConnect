package com.roommateconnect.controller;

import com.roommateconnect.dto.ApiResponse;
import com.roommateconnect.service.AccountService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/account")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    public record NameRequest(
            @NotBlank(message = "Name is required")
            @Size(min = 2, max = 120, message = "Name must be 2 to 120 characters")
            String fullName) {
    }

    public record PasswordRequest(
            @NotBlank(message = "Current password is required") String currentPassword,
            @NotBlank(message = "New password is required")
            @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters")
            @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$", message = "Use at least one letter and one number")
            String newPassword) {
    }

    public record DeactivateRequest(@NotBlank(message = "Password is required") String password) {
    }

    @PatchMapping("/name")
    public ApiResponse<Void> name(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody NameRequest request) {
        accountService.updateName(id(jwt), request.fullName());
        return ApiResponse.success("Name updated", null);
    }

    @PatchMapping("/password")
    public ApiResponse<Void> password(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody PasswordRequest request) {
        accountService.changePassword(id(jwt), request.currentPassword(), request.newPassword());
        return ApiResponse.success("Password changed", null);
    }

    @PostMapping("/logout-all")
    public ApiResponse<Void> logoutAll(@AuthenticationPrincipal Jwt jwt) {
        accountService.logoutAll(id(jwt));
        return ApiResponse.success("Logged out everywhere", null);
    }

    @PostMapping("/deactivate")
    public ApiResponse<Void> deactivate(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DeactivateRequest request) {
        accountService.deactivate(id(jwt), request.password());
        return ApiResponse.success("Account deactivated", null);
    }

    private Long id(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}