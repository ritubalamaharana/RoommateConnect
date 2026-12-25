package com.roommateconnect.service;

import com.roommateconnect.dto.MessageResponse;
import com.roommateconnect.entity.ChatPin;
import com.roommateconnect.entity.Message;
import com.roommateconnect.entity.MessageExtra;
import com.roommateconnect.entity.MessageReaction;
import com.roommateconnect.exception.BadRequestException;
import com.roommateconnect.exception.ForbiddenException;
import com.roommateconnect.exception.NotFoundException;
import com.roommateconnect.repository.ChatPinRepository;
import com.roommateconnect.repository.MessageExtraRepository;
import com.roommateconnect.repository.MessageReactionRepository;
import com.roommateconnect.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ChatExtraService {

    private static final Set<String> REACTIONS = Set.of("LIKE", "LOVE", "LAUGH", "WOW", "SAD", "THANKS");
    private static final String DELETED_TEXT = "This message was deleted";

    public record Extra(Long messageId, boolean deleted, String imageUrl, String replyName,
                        String replyText, List<String> reactions, String myReaction) {
    }

    private final MessagingService messagingService;
    private final RealtimeChatService chatService;
    private final MessageRepository messages;
    private final MessageExtraRepository extras;
    private final MessageReactionRepository reactions;
    private final ChatPinRepository pins;
    private final ImageStorageService storage;

    public MessageResponse send(Long userId, Long conversationId, String text, Long replyToId, MultipartFile file) {
        checkAccess(userId, conversationId);
        if (replyToId != null) {
            find(replyToId, conversationId);
        }

        String content = text == null ? "" : text.trim();
        ImageStorageService.StoredImage image = null;
        if (file != null && !file.isEmpty()) {
            byte[] bytes;
            try {
                bytes = file.getBytes();
            } catch (IOException ex) {
                throw new BadRequestException("Could not read the file");
            }
            if (ImageFileValidator.detectContentType(bytes) == null) {
                throw new BadRequestException("Only JPG, PNG or WEBP photos are allowed");
            }
            image = storage.upload(bytes, "roommate-connect/chat");
            if (content.isEmpty()) {
                content = "Photo";
            }
        }

        MessageResponse sent;
        try {
            sent = chatService.send(userId, conversationId, content);
        } catch (RuntimeException ex) {
            if (image != null) {
                storage.deleteQuietly(image.publicId());
            }
            throw ex;
        }

        if (replyToId != null || image != null) {
            MessageExtra extra = new MessageExtra();
            extra.setMessageId(sent.id());
            extra.setReplyToId(replyToId);
            if (image != null) {
                extra.setImageUrl(image.url());
                extra.setImagePublicId(image.publicId());
            }
            extras.save(extra);
        }
        return sent;
    }

    @Transactional(readOnly = true)
    public List<Extra> extras(Long userId, Long conversationId, List<Long> ids) {
        checkAccess(userId, conversationId);
        List<MessageReaction> all = reactions.findByMessageIdIn(ids);
        List<Extra> result = new ArrayList<>();

        for (Message message : messages.findAllById(ids)) {
            if (!message.getConversation().getId().equals(conversationId)) {
                continue;
            }
            Long id = message.getId();
            MessageExtra extra = extras.findById(id).orElse(null);

            String replyName = null;
            String replyText = null;
            if (extra != null && extra.getReplyToId() != null && !extra.isDeleted()) {
                Message original = messages.findById(extra.getReplyToId()).orElse(null);
                if (original != null) {
                    replyName = original.getSender().getFullName();
                    String text = original.getContent();
                    replyText = text.length() > 80 ? text.substring(0, 80) + "..." : text;
                }
            }

            List<String> list = all.stream().filter(r -> r.getMessageId().equals(id))
                    .map(MessageReaction::getReaction).toList();
            String mine = all.stream()
                    .filter(r -> r.getMessageId().equals(id) && r.getUserId().equals(userId))
                    .map(MessageReaction::getReaction).findFirst().orElse(null);

            result.add(new Extra(id, extra != null && extra.isDeleted(),
                    extra == null ? null : extra.getImageUrl(), replyName, replyText, list, mine));
        }
        return result;
    }

    @Transactional
    public void react(Long userId, Long messageId, String reaction) {
        if (reaction == null || !REACTIONS.contains(reaction)) {
            throw new BadRequestException("Unknown reaction");
        }
        Message message = messages.findById(messageId)
                .orElseThrow(() -> new NotFoundException("Message not found"));
        checkAccess(userId, message.getConversation().getId());
        if (extras.findById(messageId).map(MessageExtra::isDeleted).orElse(false)) {
            throw new BadRequestException("This message was deleted");
        }

        MessageReaction existing = reactions.findByMessageIdAndUserId(messageId, userId).orElse(null);
        if (existing != null && existing.getReaction().equals(reaction)) {
            reactions.delete(existing);
            return;
        }
        if (existing == null) {
            existing = new MessageReaction();
            existing.setMessageId(messageId);
            existing.setUserId(userId);
        }
        existing.setReaction(reaction);
        reactions.save(existing);
    }

    @Transactional
    public void delete(Long userId, Long messageId) {
        Message message = messages.findById(messageId)
                .orElseThrow(() -> new NotFoundException("Message not found"));
        checkAccess(userId, message.getConversation().getId());
        if (!message.getSender().getId().equals(userId)) {
            throw new ForbiddenException("You can only delete your own messages");
        }

        MessageExtra extra = extras.findById(messageId).orElseGet(() -> {
            MessageExtra created = new MessageExtra();
            created.setMessageId(messageId);
            return created;
        });
        storage.deleteQuietly(extra.getImagePublicId());
        extra.setImageUrl(null);
        extra.setImagePublicId(null);
        extra.setDeleted(true);
        extras.save(extra);

        message.setContent(DELETED_TEXT);
        reactions.deleteAll(reactions.findByMessageId(messageId));
    }

    public List<Long> pinned(Long userId) {
        return pins.findByUserId(userId).stream().map(ChatPin::getConversationId).toList();
    }

    public void pin(Long userId, Long conversationId) {
        checkAccess(userId, conversationId);
        if (pins.findByUserIdAndConversationId(userId, conversationId).isEmpty()) {
            ChatPin pin = new ChatPin();
            pin.setUserId(userId);
            pin.setConversationId(conversationId);
            pins.save(pin);
        }
    }

    public void unpin(Long userId, Long conversationId) {
        pins.findByUserIdAndConversationId(userId, conversationId).ifPresent(pins::delete);
    }

    // Throws if this user is not part of the conversation
    private void checkAccess(Long userId, Long conversationId) {
        messagingService.messages(userId, conversationId, null, 1);
    }

    private Message find(Long messageId, Long conversationId) {
        return messages.findById(messageId)
                .filter(m -> m.getConversation().getId().equals(conversationId))
                .orElseThrow(() -> new NotFoundException("Message not found"));
    }
}
