package com.lenscraft.dto;

import java.util.List;

public record UserDashboardDto(
    long totalPhotos,
    long totalBookings,
    long pendingBookings,
    List<PhotoDto> recentPhotos,
    List<CategoryCountDto> categoryOverview
) {}
