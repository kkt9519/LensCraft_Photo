package com.lenscraft.service;

import com.lenscraft.dto.PhotoDto;
import com.lenscraft.dto.PhotoUpdateRequest;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface PhotoService {
    PhotoDto uploadPhoto(MultipartFile file, String title, String description, Long categoryId, String location, Boolean isPublic);
    List<PhotoDto> getMyPhotos(String search, Long categoryId, String sortDir);
    List<PhotoDto> getPublicPortfolio(String category, String search);
    PhotoDto getPhotoById(Long id);
    PhotoFilePayload getPhotoFile(Long id);
    PhotoDto updatePhoto(Long id, PhotoUpdateRequest request);
    void deletePhoto(Long id);

    record PhotoFilePayload(Resource resource, String contentType, String fileName) {}
}
