package com.lenscraft.dto;

import com.lenscraft.entity.BookingStatus;
import jakarta.validation.constraints.NotNull;

public record BookingStatusUpdateRequest(
    @NotNull(message = "Booking status is required.")
    BookingStatus status
) {}
