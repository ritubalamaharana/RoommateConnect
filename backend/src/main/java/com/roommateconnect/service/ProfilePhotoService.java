package com.roommateconnect.service;

import com.roommateconnect.entity.UserPhoto;
import com.roommateconnect.exception.BadRequestException;
import com.roommateconnect.repository.UserBlockRepository;
import com.roommateconnect.repository.UserPhotoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProfilePhotoService {

    private final UserPhotoRepository photos;
    private final ImageStorageService storage;
    private final ActiveUserService activeUserService;
    private final UserBlockRepository blocks;

    public void upload(Long userId, MultipartFile file) {
        activeUserService.loadActiveUser(userId);
        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new BadRequestException("Could not read the file");
        }
        if (ImageFileValidator.detectContentType(bytes) == null) {
            throw new BadRequestException("Only JPG, PNG or WEBP photos are allowed");
        }

        String oldId = photos.findById(userId).map(UserPhoto::getPublicId).orElse(null);
        ImageStorageService.StoredImage stored = storage.upload(bytes, "roommate-connect/users");

        UserPhoto photo = new UserPhoto();
        photo.setUserId(userId);
        photo.setUrl(stored.url());
        photo.setPublicId(stored.publicId());
        photos.save(photo);
        storage.deleteQuietly(oldId);
    }

    public void remove(Long userId) {
        activeUserService.loadActiveUser(userId);
        photos.findById(userId).ifPresent(p -> {
            photos.delete(p);
            storage.deleteQuietly(p.getPublicId());
        });
    }

    public Optional<String> url(Long viewerId, Long userId) {
        activeUserService.loadActiveUser(viewerId);
        if (blocks.existsByBlockerIdAndBlockedId(viewerId, userId)
                || blocks.existsByBlockerIdAndBlockedId(userId, viewerId)) {
            return Optional.empty();
        }
        return photos.findById(userId).map(UserPhoto::getUrl);
    }
}