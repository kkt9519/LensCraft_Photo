package com.lenscraft.dto;

import java.time.Instant;

public record PhotoDto(
    Long id,
    String title,
    String description,
    String location,
    String imageUrl,
    String altText,
    String contentType,
    Long fileSize,
    boolean isPublic,
    boolean isExternal,
    Long categoryId,
    String categoryName,
    Long ownerId,
    String ownerName,
    Instant createdAt,
    Instant updatedAt
) {}
