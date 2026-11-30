package com.lenscraft.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ServiceUpdateRequest(
    @NotBlank(message = "Service title is required.")
    @Size(max = 120)
    String title,

    @NotBlank(message = "Service description is required.")
    @Size(max = 800)
    String description,

    @NotNull(message = "Starting price is required.")
    @DecimalMin(value = "0.00", message = "Starting price must be zero or positive.")
    BigDecimal startingPrice,

    @Size(max = 80)
    String durationLabel,

    @Size(max = 400)
    String deliverables,

    Boolean active
) {}
