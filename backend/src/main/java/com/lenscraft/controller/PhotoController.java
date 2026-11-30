package com.lenscraft.controller;

import com.lenscraft.dto.ApiResponse;
import com.lenscraft.dto.PhotoDto;
import com.lenscraft.dto.PhotoUpdateRequest;
import com.lenscraft.service.PhotoService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/photos")
public class PhotoController {

    private final PhotoService photoService;

    public PhotoController(PhotoService photoService) {
        this.photoService = photoService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<PhotoDto>> uploadPhoto(
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("categoryId") Long categoryId,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "isPublic", required = false, defaultValue = "false") Boolean isPublic
    ) {
        PhotoDto photo = photoService.uploadPhoto(file, title, description, categoryId, location, isPublic);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Photograph uploaded successfully.", photo));
    }

    @GetMapping("/my-photos")
    public ResponseEntity<ApiResponse<List<PhotoDto>>> getMyPhotos(
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "categoryId", required = false) Long categoryId,
            @RequestParam(value = "sort", required = false, defaultValue = "desc") String sort
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Photographs retrieved.", photoService.getMyPhotos(search, categoryId, sort)));
    }

    @GetMapping("/public")
    public ResponseEntity<ApiResponse<List<PhotoDto>>> getPublicPortfolio(
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "search", required = false) String search
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Public portfolio retrieved.", photoService.getPublicPortfolio(category, search)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PhotoDto>> getPhotoById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Photograph details loaded.", photoService.getPhotoById(id)));
    }

    @GetMapping("/{id}/file")
    public ResponseEntity<Resource> getPhotoFile(@PathVariable Long id) {
        PhotoService.PhotoFilePayload payload = photoService.getPhotoFile(id);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(payload.contentType()))
            .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS).cachePrivate())
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + payload.fileName().replace("\"", "") + "\"")
            .body(payload.resource());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PhotoDto>> updatePhoto(
            @PathVariable Long id,
            @Valid @RequestBody PhotoUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Photograph updated successfully.", photoService.updatePhoto(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePhoto(@PathVariable Long id) {
        photoService.deletePhoto(id);
        return ResponseEntity.ok(ApiResponse.ok("Photograph deleted successfully."));
    }
}
