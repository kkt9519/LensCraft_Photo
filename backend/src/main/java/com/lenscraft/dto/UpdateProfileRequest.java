package com.lenscraft.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
    @NotBlank(message = "Full name is required.")
    @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
    String fullName,

    @Size(max = 500, message = "Bio cannot exceed 500 characters.")
    String bio,

    @Size(max = 30, message = "Phone number cannot exceed 30 characters.")
    String phone,

    @Size(max = 120, message = "Location cannot exceed 120 characters.")
    String location
) {}
