package com.lenscraft.service;

import com.lenscraft.dto.*;
import jakarta.servlet.http.HttpServletResponse;

public interface AuthService {
    UserDto register(RegisterRequest request);
    AuthResponse login(LoginRequest request, HttpServletResponse response);
    void logout(HttpServletResponse response);
    UserDto getCurrentUser();
    UserDto updateProfile(UpdateProfileRequest request);
    void changePassword(ChangePasswordRequest request);
    String forgotPassword(ForgotPasswordRequest request);
    void resetPassword(ResetPasswordRequest request);
}
