package com.lenscraft.dto;

import java.time.Instant;

public record CategoryDto(
    Long id,
    String name,
    String slug,
    String description,
    long photoCount,
    Instant createdAt
) {}
