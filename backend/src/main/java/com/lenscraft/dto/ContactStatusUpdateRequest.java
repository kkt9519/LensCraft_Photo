package com.lenscraft.dto;

import com.lenscraft.entity.MessageStatus;
import jakarta.validation.constraints.NotNull;

public record ContactStatusUpdateRequest(
    @NotNull(message = "Message status is required.")
    MessageStatus status
) {}
