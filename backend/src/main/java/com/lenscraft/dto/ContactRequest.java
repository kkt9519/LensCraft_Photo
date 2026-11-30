package com.lenscraft.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactRequest(
    @NotBlank(message = "Your name is required.")
    @Size(min = 2, max = 120, message = "Name must be between 2 and 120 characters.")
    String name,

    @NotBlank(message = "Email address is required.")
    @Email(message = "Please enter a valid email address.")
    @Size(max = 160, message = "Email cannot exceed 160 characters.")
    String email,

    @NotBlank(message = "Subject is required.")
    @Size(min = 2, max = 200, message = "Subject must be between 2 and 200 characters.")
    String subject,

    @NotBlank(message = "Message is required.")
    @Size(min = 10, max = 2000, message = "Message must be between 10 and 2000 characters.")
    String message
) {}
