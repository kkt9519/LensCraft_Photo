package com.lenscraft.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record BookingRequest(
    @NotBlank(message = "Customer name is required.")
    @Size(min = 2, max = 120, message = "Customer name must be between 2 and 120 characters.")
    String customerName,

    @NotBlank(message = "Email address is required.")
    @Email(message = "Please enter a valid email address.")
    @Size(max = 160, message = "Email cannot exceed 160 characters.")
    String email,

    @NotBlank(message = "Phone number is required.")
    @Size(min = 7, max = 30, message = "Phone number must be between 7 and 30 characters.")
    String phoneNumber,

    @NotBlank(message = "Photography service is required.")
    @Size(max = 120, message = "Service name is too long.")
    String photographyService,

    @NotNull(message = "Preferred date is required.")
    @FutureOrPresent(message = "Preferred date must be today or in the future.")
    LocalDate preferredDate,

    @NotBlank(message = "Location is required.")
    @Size(min = 2, max = 200, message = "Location must be between 2 and 200 characters.")
    String location,

    @Size(max = 1000, message = "Additional message cannot exceed 1000 characters.")
    String additionalMessage
) {}
