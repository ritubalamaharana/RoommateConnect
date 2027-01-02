package com.roommateconnect.controller;

import com.roommateconnect.dto.ApiResponse;
import com.roommateconnect.service.ProfilePhotoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/photos")
@RequiredArgsConstructor
public class ProfilePhotoController {

    private final ProfilePhotoService service;

    @PostMapping("/me")
    public ResponseEntity<ApiResponse<Void>> upload(@AuthenticationPrincipal Jwt jwt,
                                                    @RequestParam("file") MultipartFile file) {
        service.upload(Long.valueOf(jwt.getSubject()), file);
        return ResponseEntity.ok(ApiResponse.<Void>success("Photo updated", null));
    }

    @DeleteMapping("/me")
    public ResponseEntity<ApiResponse<Void>> remove(@AuthenticationPrincipal Jwt jwt) {
        service.remove(Long.valueOf(jwt.getSubject()));
        return ResponseEntity.ok(ApiResponse.<Void>success("Photo removed", null));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<String>> view(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        String url = service.url(Long.valueOf(jwt.getSubject()), userId).orElse(null);
        return ResponseEntity.ok(ApiResponse.success("Photo", url));
    }
}