package com.lenscraft.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PhotoUpdateRequest(
    @NotBlank(message = "Photo title is required.")
    @Size(min = 2, max = 160, message = "Title must be between 2 and 160 characters.")
    String title,

    @Size(max = 1000, message = "Description cannot exceed 1000 characters.")
    String description,

    @NotNull(message = "Category is required.")
    Long categoryId,

    @Size(max = 160, message = "Location cannot exceed 160 characters.")
    String location,

    Boolean isPublic
) {}
