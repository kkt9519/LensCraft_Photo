package com.lenscraft.util;

import com.lenscraft.dto.*;
import com.lenscraft.entity.*;

public final class DtoMapper {

    private DtoMapper() {}

    public static UserDto toUserDto(User user) {
        return new UserDto(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole(),
            user.getBio(),
            user.getPhone(),
            user.getLocation(),
            user.isActive(),
            user.getCreatedAt()
        );
    }

    public static CategoryDto toCategoryDto(Category category, long photoCount) {
        return new CategoryDto(
            category.getId(),
            category.getName(),
            category.getSlug(),
            category.getDescription(),
            photoCount,
            category.getCreatedAt()
        );
    }

    public static PhotoDto toPhotoDto(Photo photo) {
        boolean external = photo.getExternalUrl() != null && !photo.getExternalUrl().isBlank();
        String imageUrl = external ? photo.getExternalUrl() : "/api/photos/" + photo.getId() + "/file";
        return new PhotoDto(
            photo.getId(),
            photo.getTitle(),
            photo.getDescription(),
            photo.getLocation(),
            imageUrl,
            photo.getAltText() != null && !photo.getAltText().isBlank() ? photo.getAltText() : photo.getTitle(),
            photo.getContentType(),
            photo.getFileSize(),
            photo.isPublic(),
            external,
            photo.getCategory().getId(),
            photo.getCategory().getName(),
            photo.getUser().getId(),
            photo.getUser().getFullName(),
            photo.getCreatedAt(),
            photo.getUpdatedAt()
        );
    }

    public static BookingDto toBookingDto(Booking booking) {
        return new BookingDto(
            booking.getId(),
            booking.getCustomerName(),
            booking.getEmail(),
            booking.getPhoneNumber(),
            booking.getPhotographyService(),
            booking.getPreferredDate(),
            booking.getLocation(),
            booking.getAdditionalMessage(),
            booking.getStatus(),
            booking.getUser().getId(),
            booking.getUser().getFullName(),
            booking.getCreatedAt(),
            booking.getUpdatedAt()
        );
    }

    public static ContactMessageDto toContactMessageDto(ContactMessage message) {
        return new ContactMessageDto(
            message.getId(),
            message.getName(),
            message.getEmail(),
            message.getSubject(),
            message.getMessage(),
            message.getStatus(),
            message.getCreatedAt()
        );
    }

    public static ServiceDto toServiceDto(PhotographyServiceItem service) {
        return new ServiceDto(
            service.getId(),
            service.getTitle(),
            service.getSlug(),
            service.getDescription(),
            service.getStartingPrice(),
            service.getImageUrl(),
            service.getDurationLabel(),
            service.getDeliverables(),
            service.getDisplayOrder(),
            service.isActive()
        );
    }
}
