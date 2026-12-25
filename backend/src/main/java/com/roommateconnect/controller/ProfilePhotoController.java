package com.roommateconnect.controller;

import com.roommateconnect.dto.ApiResponse;
import com.roommateconnect.service.ProfilePhotoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URI;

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
    public ResponseEntity<Void> view(@PathVariable Long userId) {
        return service.url(userId)
                .map(url -> ResponseEntity.status(HttpStatus.FOUND).location(URI.create(url)).<Void>build())
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}