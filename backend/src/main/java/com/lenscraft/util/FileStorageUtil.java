package com.lenscraft.util;

import com.lenscraft.exception.FileStorageException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Component
public class FileStorageUtil {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");
    private static final Map<String, String> EXTENSION_TO_MIME = Map.of(
        "jpg", "image/jpeg",
        "jpeg", "image/jpeg",
        "png", "image/png",
        "webp", "image/webp"
    );

    private final Path uploadRoot;
    private final long maxBytes;

    public FileStorageUtil(
            @Value("${app.upload.dir:./uploads/photos}") String uploadDir,
            @Value("${app.upload.max-bytes:10485760}") long maxBytes
    ) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.maxBytes = maxBytes;
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException ex) {
            throw new FileStorageException("Could not initialize photo upload directory.", ex);
        }
    }

    public StoredFile storeImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileStorageException("Please select an image file to upload.");
        }
        if (file.getSize() > maxBytes) {
            throw new FileStorageException("File size exceeds the maximum limit of " + (maxBytes / (1024 * 1024)) + "MB.");
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload";
        String ext = extractExtension(originalName);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new FileStorageException("Unsupported image format. Allowed formats: JPG, JPEG, PNG, WEBP.");
        }

        String detectedMime = verifyImageMagicBytes(file, ext);
        String safeFileName = UUID.randomUUID() + "." + ext;
        Path targetPath = resolveSafePath(safeFileName);

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new FileStorageException("Failed to save uploaded photograph.", ex);
        }

        String sanitizedOriginal = Paths.get(originalName).getFileName().toString();
        return new StoredFile(safeFileName, sanitizedOriginal, detectedMime, file.getSize());
    }

    public Resource loadAsResource(String fileName) {
        Path filePath = resolveSafePath(fileName);
        try {
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new FileStorageException("Photograph file not found.");
            }
            return resource;
        } catch (MalformedURLException ex) {
            throw new FileStorageException("Invalid photograph file path.", ex);
        }
    }

    public void deleteIfExists(String fileName) {
        if (fileName == null || fileName.isBlank()) {
            return;
        }
        try {
            Path filePath = resolveSafePath(fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException ignored) {
            // Best-effort cleanup on local disk
        }
    }

    private Path resolveSafePath(String fileName) {
        if (fileName == null || fileName.isBlank() || fileName.contains("..") || fileName.contains("/") || fileName.contains("\\")) {
            throw new FileStorageException("Invalid file name.");
        }
        Path resolved = this.uploadRoot.resolve(fileName).normalize();
        if (!resolved.startsWith(this.uploadRoot)) {
            throw new FileStorageException("Invalid file path outside upload directory.");
        }
        return resolved;
    }

    private String extractExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) {
            return "";
        }
        return filename.substring(dot + 1).toLowerCase(Locale.ENGLISH);
    }

    private String verifyImageMagicBytes(MultipartFile file, String ext) {
        byte[] header = new byte[12];
        int read;
        try (InputStream in = file.getInputStream()) {
            read = in.read(header);
        } catch (IOException ex) {
            throw new FileStorageException("Unable to read uploaded file.", ex);
        }

        if (read < 4) {
            throw new FileStorageException("Invalid or corrupted image file.");
        }

        boolean isJpeg = (header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8 && (header[2] & 0xFF) == 0xFF;
        boolean isPng = (header[0] & 0xFF) == 0x89 && header[1] == 'P' && header[2] == 'N' && header[3] == 'G';
        boolean isWebp = read >= 12
            && header[0] == 'R' && header[1] == 'I' && header[2] == 'F' && header[3] == 'F'
            && header[8] == 'W' && header[9] == 'E' && header[10] == 'B' && header[11] == 'P';

        if (("jpg".equals(ext) || "jpeg".equals(ext)) && isJpeg) {
            return "image/jpeg";
        }
        if ("png".equals(ext) && isPng) {
            return "image/png";
        }
        if ("webp".equals(ext) && isWebp) {
            return "image/webp";
        }

        throw new FileStorageException("File content does not match the declared image format (" + EXTENSION_TO_MIME.get(ext) + ").");
    }

    public record StoredFile(String fileName, String originalFileName, String contentType, long fileSize) {}
}
