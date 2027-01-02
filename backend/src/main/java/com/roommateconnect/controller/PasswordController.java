package com.roommateconnect.controller;

import com.roommateconnect.dto.ApiResponse;
import com.roommateconnect.dto.ResendVerificationRequest;
import com.roommateconnect.dto.ResetPasswordRequest;
import com.roommateconnect.service.EmailThrottleService;
import com.roommateconnect.service.PasswordResetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class PasswordController {

    private final PasswordResetService service;
    private final EmailThrottleService throttle;

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgot(@Valid @RequestBody ResendVerificationRequest request) {
        throttle.check(request.email());
        service.request(request.email());
        return ResponseEntity.ok(ApiResponse.<Void>success(
                "If the account exists, a reset link has been sent", null));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> reset(@Valid @RequestBody ResetPasswordRequest request) {
        service.reset(request.token(), request.password());
        return ResponseEntity.ok(ApiResponse.<Void>success("Password changed", null));
    }
}