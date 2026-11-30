package com.lenscraft.service.impl;

import com.lenscraft.dto.PhotoDto;
import com.lenscraft.dto.PhotoUpdateRequest;
import com.lenscraft.entity.Category;
import com.lenscraft.entity.Photo;
import com.lenscraft.entity.User;
import com.lenscraft.exception.BadRequestException;
import com.lenscraft.exception.ForbiddenException;
import com.lenscraft.exception.ResourceNotFoundException;
import com.lenscraft.exception.UnauthorizedException;
import com.lenscraft.repository.CategoryRepository;
import com.lenscraft.repository.PhotoRepository;
import com.lenscraft.security.SecurityUtil;
import com.lenscraft.service.PhotoService;
import com.lenscraft.util.DtoMapper;
import com.lenscraft.util.FileStorageUtil;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Locale;

@Service
public class PhotoServiceImpl implements PhotoService {

    private final PhotoRepository photoRepository;
    private final CategoryRepository categoryRepository;
    private final FileStorageUtil fileStorageUtil;
    private final SecurityUtil securityUtil;

    public PhotoServiceImpl(
            PhotoRepository photoRepository,
            CategoryRepository categoryRepository,
            FileStorageUtil fileStorageUtil,
            SecurityUtil securityUtil
    ) {
        this.photoRepository = photoRepository;
        this.categoryRepository = categoryRepository;
        this.fileStorageUtil = fileStorageUtil;
        this.securityUtil = securityUtil;
    }

    @Override
    @Transactional
    public PhotoDto uploadPhoto(
            MultipartFile file,
            String title,
            String description,
            Long categoryId,
            String location,
            Boolean isPublic
    ) {
        if (title == null || title.trim().length() < 2 || title.trim().length() > 160) {
            throw new BadRequestException("Photo title must be between 2 and 160 characters.");
        }
        if (categoryId == null) {
            throw new BadRequestException("Please select a photography category.");
        }

        User owner = securityUtil.getCurrentUser();
        Category category = categoryRepository.findById(categoryId)
            .orElseThrow(() -> new ResourceNotFoundException("Selected photography category was not found."));

        FileStorageUtil.StoredFile stored = fileStorageUtil.storeImage(file);

        Photo photo = new Photo();
        photo.setTitle(title.trim());
        photo.setDescription(description != null ? description.trim() : null);
        photo.setLocation(location != null ? location.trim() : null);
        photo.setFileName(stored.fileName());
        photo.setOriginalFileName(stored.originalFileName());
        photo.setContentType(stored.contentType());
        photo.setFileSize(stored.fileSize());
        photo.setAltText(title.trim());
        photo.setPublic(Boolean.TRUE.equals(isPublic));
        photo.setUser(owner);
        photo.setCategory(category);

        Photo saved = photoRepository.save(photo);
        return DtoMapper.toPhotoDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PhotoDto> getMyPhotos(String search, Long categoryId, String sortDir) {
        User currentUser = securityUtil.getCurrentUser();
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        List<Photo> photos = photoRepository.findByUserId(currentUser.getId(), Sort.by(direction, "createdAt"));

        return photos.stream()
            .filter(p -> categoryId == null || p.getCategory().getId().equals(categoryId))
            .filter(p -> matchesSearch(p, search))
            .map(DtoMapper::toPhotoDto)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PhotoDto> getPublicPortfolio(String category, String search) {
        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");
        List<Photo> photos = (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category))
            ? photoRepository.findPublicByCategoryName(category.trim(), sort)
            : photoRepository.findByIsPublicTrue(sort);

        return photos.stream()
            .filter(p -> matchesSearch(p, search))
            .map(DtoMapper::toPhotoDto)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PhotoDto getPhotoById(Long id) {
        Photo photo = photoRepository.findDetailedById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Photograph not found."));
        verifyReadAccess(photo);
        return DtoMapper.toPhotoDto(photo);
    }

    @Override
    @Transactional(readOnly = true)
    public PhotoFilePayload getPhotoFile(Long id) {
        Photo photo = photoRepository.findDetailedById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Photograph not found."));
        verifyReadAccess(photo);

        if (photo.getFileName() == null || photo.getFileName().isBlank()) {
            throw new ResourceNotFoundException("This photograph is hosted externally and has no local file.");
        }
        Resource resource = fileStorageUtil.loadAsResource(photo.getFileName());
        String mime = photo.getContentType() != null ? photo.getContentType() : "application/octet-stream";
        String downloadName = photo.getOriginalFileName() != null ? photo.getOriginalFileName() : photo.getFileName();
        return new PhotoFilePayload(resource, mime, downloadName);
    }

    @Override
    @Transactional
    public PhotoDto updatePhoto(Long id, PhotoUpdateRequest request) {
        Photo photo = photoRepository.findDetailedById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Photograph not found."));
        verifyManageAccess(photo);

        Category category = categoryRepository.findById(request.categoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found."));

        photo.setTitle(request.title().trim());
        photo.setDescription(request.description() != null ? request.description().trim() : null);
        photo.setLocation(request.location() != null ? request.location().trim() : null);
        photo.setAltText(request.title().trim());
        photo.setCategory(category);
        if (request.isPublic() != null) {
            photo.setPublic(request.isPublic());
        }

        Photo saved = photoRepository.save(photo);
        return DtoMapper.toPhotoDto(saved);
    }

    @Override
    @Transactional
    public void deletePhoto(Long id) {
        Photo photo = photoRepository.findDetailedById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Photograph not found."));
        verifyManageAccess(photo);

        String storedFileName = photo.getFileName();
        photoRepository.delete(photo);
        fileStorageUtil.deleteIfExists(storedFileName);
    }

    private void verifyReadAccess(Photo photo) {
        if (photo.isPublic()) {
            return;
        }
        User currentUser = securityUtil.findCurrentUser()
            .orElseThrow(() -> new UnauthorizedException("Authentication is required to view this private photograph."));
        if (!photo.getUser().getId().equals(currentUser.getId()) && !securityUtil.isAdmin(currentUser)) {
            throw new ForbiddenException("You do not have permission to view this private photograph.");
        }
    }

    private void verifyManageAccess(Photo photo) {
        User currentUser = securityUtil.getCurrentUser();
        if (!photo.getUser().getId().equals(currentUser.getId()) && !securityUtil.isAdmin(currentUser)) {
            throw new ForbiddenException("Only the photograph owner or an administrator can modify this photograph.");
        }
    }

    private boolean matchesSearch(Photo photo, String search) {
        if (search == null || search.isBlank()) {
            return true;
        }
        String needle = search.trim().toLowerCase(Locale.ENGLISH);
        return (photo.getTitle() != null && photo.getTitle().toLowerCase(Locale.ENGLISH).contains(needle))
            || (photo.getDescription() != null && photo.getDescription().toLowerCase(Locale.ENGLISH).contains(needle))
            || (photo.getLocation() != null && photo.getLocation().toLowerCase(Locale.ENGLISH).contains(needle))
            || (photo.getCategory() != null && photo.getCategory().getName().toLowerCase(Locale.ENGLISH).contains(needle));
    }
}
