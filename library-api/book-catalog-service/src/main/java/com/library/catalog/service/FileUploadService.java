package com.library.catalog.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class FileUploadService {
    private final Cloudinary cloudinary;

    @Value("${cloudinary.api-key:}")
    private String apiKey;

    private final Path uploadDir = Path.of("./uploads/covers").toAbsolutePath().normalize();

    public String uploadImage(MultipartFile file) throws IOException {
        if (apiKey != null && !apiKey.isBlank() && !apiKey.equalsIgnoreCase("demo")) {
            try {
                Map uploadResult = cloudinary.uploader().upload(file.getBytes(), 
                    ObjectUtils.asMap("folder", "library_covers"));
                return uploadResult.get("secure_url").toString();
            } catch (Exception e) {
                log.warn("Cloudinary upload failed, falling back to local storage: {}", e.getMessage());
            }
        }

        // Local storage fallback
        Files.createDirectories(uploadDir);
        String orig = file.getOriginalFilename();
        String ext = (orig != null && orig.contains(".")) ? orig.substring(orig.lastIndexOf(".")) : ".jpg";
        String fileName = UUID.randomUUID().toString().replace("-", "") + ext;
        Path target = uploadDir.resolve(fileName);
        byte[] bytes = file.getBytes();
        Files.copy(new ByteArrayInputStream(bytes), target, StandardCopyOption.REPLACE_EXISTING);

        // Also copy to frontend public/covers if directory exists so Vite can serve it immediately
        try {
            Path viteCovers = Path.of("library-ui/web/public/covers").toAbsolutePath().normalize();
            if (Files.exists(viteCovers)) {
                Files.copy(new ByteArrayInputStream(bytes), viteCovers.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
                return "/covers/" + fileName;
            }
        } catch (Exception ignored) {}

        return "/api/books/covers/" + fileName;
    }

    public byte[] loadImage(String fileName) throws IOException {
        Path filePath = uploadDir.resolve(fileName).normalize();
        if (!Files.exists(filePath)) {
            Path viteCovers = Path.of("library-ui/web/public/covers").toAbsolutePath().normalize();
            Path altPath = viteCovers.resolve(fileName);
            if (Files.exists(altPath)) {
                return Files.readAllBytes(altPath);
            }
            throw new IOException("File not found: " + fileName);
        }
        return Files.readAllBytes(filePath);
    }
}
