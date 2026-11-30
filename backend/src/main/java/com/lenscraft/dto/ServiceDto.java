package com.lenscraft.dto;

import java.math.BigDecimal;

public record ServiceDto(
    Long id,
    String title,
    String slug,
    String description,
    BigDecimal startingPrice,
    String imageUrl,
    String durationLabel,
    String deliverables,
    int displayOrder,
    boolean active
) {}
