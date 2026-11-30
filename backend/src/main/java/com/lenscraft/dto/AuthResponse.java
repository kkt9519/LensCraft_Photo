package com.lenscraft.dto;

public record AuthResponse(
    String accessToken,
    String tokenType,
    UserDto user
) {}
