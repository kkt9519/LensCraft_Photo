package com.lenscraft.dto;

public record CategoryCountDto(
    Long categoryId,
    String categoryName,
    long count
) {}
