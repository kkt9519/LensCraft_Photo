package com.lenscraft.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
    @NotBlank(message = "Category name is required.")
    @Size(min = 2, max = 80, message = "Category name must be between 2 and 80 characters.")
    String name,

    @Size(max = 300, message = "Description cannot exceed 300 characters.")
    String description
) {}
