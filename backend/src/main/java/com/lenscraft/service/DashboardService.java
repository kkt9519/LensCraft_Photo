package com.lenscraft.service;

import com.lenscraft.dto.*;

import java.util.List;

public interface DashboardService {
    UserDashboardDto getUserDashboard();
    AdminStatsDto getAdminStats();
    List<UserDto> getAllUsers();
    UserDto updateUserByAdmin(Long userId, AdminUserUpdateRequest request);
    List<PhotoDto> getAllPhotosAdmin();
    List<BookingDto> getAllBookingsAdmin();
}
