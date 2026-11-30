package com.lenscraft.dto;

import com.lenscraft.entity.BookingStatus;
import java.time.Instant;
import java.time.LocalDate;

public record BookingDto(
    Long id,
    String customerName,
    String email,
    String phoneNumber,
    String photographyService,
    LocalDate preferredDate,
    String location,
    String additionalMessage,
    BookingStatus status,
    Long userId,
    String userFullName,
    Instant createdAt,
    Instant updatedAt
) {}
