package com.lenscraft.dto;

import com.lenscraft.entity.MessageStatus;
import java.time.Instant;

public record ContactMessageDto(
    Long id,
    String name,
    String email,
    String subject,
    String message,
    MessageStatus status,
    Instant createdAt
) {}
