package com.lenscraft.dto;

import com.lenscraft.entity.Role;
import jakarta.validation.constraints.NotNull;

public record AdminUserUpdateRequest(
    @NotNull(message = "Role is required.")
    Role role,

    @NotNull(message = "Active status is required.")
    Boolean active
) {}
