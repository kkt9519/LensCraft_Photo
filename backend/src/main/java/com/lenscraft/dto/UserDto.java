package com.lenscraft.dto;

import com.lenscraft.entity.Role;
import java.time.Instant;

public record UserDto(
    Long id,
    String fullName,
    String email,
    Role role,
    String bio,
    String phone,
    String location,
    boolean active,
    Instant createdAt
) {}
