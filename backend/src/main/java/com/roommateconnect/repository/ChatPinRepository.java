package com.roommateconnect.repository;

import com.roommateconnect.entity.ChatPin;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChatPinRepository extends JpaRepository<ChatPin, Long> {

    List<ChatPin> findByUserId(Long userId);

    Optional<ChatPin> findByUserIdAndConversationId(Long userId, Long conversationId);
}
