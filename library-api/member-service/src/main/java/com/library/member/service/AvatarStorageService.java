package com.library.member.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class AvatarStorageService {

    private static final byte[] PNG_SIGNATURE = {
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A
    };

    private final Path uploadDirectory;
    private final long maxSizeBytes;

    public AvatarStorageService(
            @Value("${app.avatar.upload-dir:./uploads/avatars}") String uploadDirectory,
            @Value("${app.avatar.max-size-bytes:5242880}") long maxSizeBytes
    ) {
        this.uploadDirectory = Path.of(uploadDirectory).toAbsolutePath().normalize();
        this.maxSizeBytes = maxSizeBytes;
    }

    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Avatar image is required");
        }
        if (file.getSize() > maxSizeBytes) {
            throw new IllegalArgumentException("Avatar image must not exceed 5 MB");
        }

        try {
            byte[] content = file.getBytes();
            String extension = detectExtension(content);
            String fileName = UUID.randomUUID() + extension;
            Files.createDirectories(uploadDirectory);
            Files.write(
                    uploadDirectory.resolve(fileName),
                    content,
                    StandardOpenOption.CREATE_NEW
            );
            return fileName;
        } catch (IOException exception) {
            throw new IllegalStateException("Could not store avatar image", exception);
        }
    }

    public Resource load(String fileName) {
        if (fileName == null || !fileName.matches("[a-f0-9\\-]{36}\\.(png|jpg)")) {
            throw new NoSuchElementException("Avatar image not found");
        }
        Path file = uploadDirectory.resolve(fileName).normalize();
        if (!file.getParent().equals(uploadDirectory)) {
            throw new NoSuchElementException("Avatar image not found");
        }
        try {
            Resource resource = new UrlResource(file.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new NoSuchElementException("Avatar image not found");
            }
            return resource;
        } catch (MalformedURLException exception) {
            throw new NoSuchElementException("Avatar image not found");
        }
    }

    public MediaType mediaType(String fileName) {
        return fileName.endsWith(".png") ? MediaType.IMAGE_PNG : MediaType.IMAGE_JPEG;
    }

    public void delete(String fileName) {
        if (fileName == null || !fileName.matches("[a-f0-9\\-]{36}\\.(png|jpg)")) {
            return;
        }
        try {
            Files.deleteIfExists(uploadDirectory.resolve(fileName).normalize());
        } catch (IOException ignored) {
            // An orphaned previous avatar must not fail an otherwise valid profile update.
        }
    }

    private String detectExtension(byte[] content) {
        if (startsWith(content, PNG_SIGNATURE)) {
            return ".png";
        }
        if (content.length >= 3
                && content[0] == (byte) 0xFF
                && content[1] == (byte) 0xD8
                && content[2] == (byte) 0xFF) {
            return ".jpg";
        }
        throw new IllegalArgumentException("Avatar must be a valid JPEG or PNG image");
    }

    private boolean startsWith(byte[] content, byte[] signature) {
        if (content.length < signature.length) {
            return false;
        }
        for (int index = 0; index < signature.length; index++) {
            if (content[index] != signature[index]) {
                return false;
            }
        }
        return true;
    }
}
