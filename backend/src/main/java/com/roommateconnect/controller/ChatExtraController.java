package com.roommateconnect.controller;

import com.roommateconnect.dto.ApiResponse;
import com.roommateconnect.dto.MessageResponse;
import com.roommateconnect.service.ChatExtraService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/chat")
@RequiredArgsConstructor
public class ChatExtraController {

    private final ChatExtraService service;

    @PostMapping("/{conversationId}/send")
    public ResponseEntity<ApiResponse<MessageResponse>> send(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long conversationId,
            @RequestParam(required = false) String text,
            @RequestParam(required = false) Long replyTo,
            @RequestParam(required = false) MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.success("Message sent",
                service.send(id(jwt), conversationId, text, replyTo, file)));
    }

    @GetMapping("/{conversationId}/extras")
    public ResponseEntity<ApiResponse<List<ChatExtraService.Extra>>> extras(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long conversationId,
            @RequestParam List<Long> ids) {
        return ResponseEntity.ok(ApiResponse.success("Extras", service.extras(id(jwt), conversationId, ids)));
    }

    @PutMapping("/messages/{messageId}/reaction")
    public ResponseEntity<ApiResponse<Void>> react(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long messageId,
            @RequestParam String type) {
        service.react(id(jwt), messageId, type);
        return ok("Saved");
    }

    @DeleteMapping("/messages/{messageId}")
    public ResponseEntity<ApiResponse<Void>> delete(@AuthenticationPrincipal Jwt jwt,
                                                    @PathVariable Long messageId) {
        service.delete(id(jwt), messageId);
        return ok("Deleted");
    }

    @GetMapping("/pins")
    public ResponseEntity<ApiResponse<List<Long>>> pins(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(ApiResponse.success("Pinned chats", service.pinned(id(jwt))));
    }

    @PutMapping("/pins/{conversationId}")
    public ResponseEntity<ApiResponse<Void>> pin(@AuthenticationPrincipal Jwt jwt,
                                                 @PathVariable Long conversationId) {
        service.pin(id(jwt), conversationId);
        return ok("Pinned");
    }

    @DeleteMapping("/pins/{conversationId}")
    public ResponseEntity<ApiResponse<Void>> unpin(@AuthenticationPrincipal Jwt jwt,
                                                   @PathVariable Long conversationId) {
        service.unpin(id(jwt), conversationId);
        return ok("Unpinned");
    }

    private Long id(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    private ResponseEntity<ApiResponse<Void>> ok(String message) {
        return ResponseEntity.ok(ApiResponse.<Void>success(message, null));
    }
}
