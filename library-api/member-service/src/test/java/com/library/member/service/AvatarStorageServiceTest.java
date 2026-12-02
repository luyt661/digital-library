package com.library.member.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AvatarStorageServiceTest {

    @TempDir
    Path tempDir;

    @Test
    void storesPngWithGeneratedFileName() throws Exception {
        AvatarStorageService service = new AvatarStorageService(tempDir.toString(), 5_242_880);
        byte[] png = new byte[] {
                (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3
        };
        MockMultipartFile file =
                new MockMultipartFile("file", "avatar.png", "image/png", png);

        String fileName = service.store(file);

        assertTrue(fileName.matches("[a-f0-9\\-]{36}\\.png"));
        assertArrayEquals(png, Files.readAllBytes(tempDir.resolve(fileName)));
    }

    @Test
    void rejectsNonImageContentEvenWhenMimeTypeClaimsImage() {
        AvatarStorageService service = new AvatarStorageService(tempDir.toString(), 5_242_880);
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "avatar.png",
                "image/png",
                "not-an-image".getBytes()
        );

        assertThrows(IllegalArgumentException.class, () -> service.store(file));
    }

    @Test
    void rejectsFilesLargerThanConfiguredLimit() {
        AvatarStorageService service = new AvatarStorageService(tempDir.toString(), 8);
        byte[] png = new byte[] {
                (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 1
        };
        MockMultipartFile file =
                new MockMultipartFile("file", "avatar.png", "image/png", png);

        assertThrows(IllegalArgumentException.class, () -> service.store(file));
    }
}
