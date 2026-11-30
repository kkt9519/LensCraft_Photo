package com.lenscraft.dto;

public record AdminStatsDto(
    long totalUsers,
    long totalPhotos,
    long totalBookings,
    long pendingBookings,
    long totalMessages
) {}
