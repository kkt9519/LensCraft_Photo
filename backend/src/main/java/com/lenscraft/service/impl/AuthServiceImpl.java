package com.lenscraft.service.impl;

import com.lenscraft.dto.*;
import com.lenscraft.entity.PasswordResetToken;
import com.lenscraft.entity.Role;
import com.lenscraft.entity.User;
import com.lenscraft.exception.BadRequestException;
import com.lenscraft.exception.DuplicateResourceException;
import com.lenscraft.repository.PasswordResetTokenRepository;
import com.lenscraft.repository.UserRepository;
import com.lenscraft.security.JwtService;
import com.lenscraft.security.SecurityUtil;
import com.lenscraft.service.AuthService;
import com.lenscraft.util.DtoMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.UUID;

@Service
public class AuthServiceImpl implements AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthServiceImpl.class);

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final SecurityUtil securityUtil;
    private final boolean exposeResetToken;

    public AuthServiceImpl(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            SecurityUtil securityUtil,
            @Value("${app.auth.expose-reset-token:false}") boolean exposeResetToken
    ) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.securityUtil = securityUtil;
        this.exposeResetToken = exposeResetToken;
    }

    @Override
    @Transactional
    public UserDto register(RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match.");
        }

        String normalizedEmail = request.email().trim().toLowerCase(Locale.ENGLISH);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email address already exists.");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(Role.USER);
        user.setActive(true);

        User saved = userRepository.save(user);
        return DtoMapper.toUserDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request, HttpServletResponse response) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ENGLISH);
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
            .orElseThrow(() -> new BadRequestException("Invalid email or password."));

        String token = jwtService.generateToken(user, request.rememberMe());
        response.addHeader(HttpHeaders.SET_COOKIE, jwtService.buildAuthCookie(token, request.rememberMe()).toString());

        return new AuthResponse(token, "Bearer", DtoMapper.toUserDto(user));
    }

    @Override
    public void logout(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, jwtService.buildClearAuthCookie().toString());
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getCurrentUser() {
        return DtoMapper.toUserDto(securityUtil.getCurrentUser());
    }

    @Override
    @Transactional
    public UserDto updateProfile(UpdateProfileRequest request) {
        User user = securityUtil.getCurrentUser();
        user.setFullName(request.fullName().trim());
        user.setBio(request.bio() != null ? request.bio().trim() : null);
        user.setPhone(request.phone() != null ? request.phone().trim() : null);
        user.setLocation(request.location() != null ? request.location().trim() : null);
        User saved = userRepository.save(user);
        return DtoMapper.toUserDto(saved);
    }

    @Override
    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new BadRequestException("New password and confirmation do not match.");
        }
        User user = securityUtil.getCurrentUser();
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Override
    @Transactional
    public String forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ENGLISH);
        var userOpt = userRepository.findByEmailIgnoreCase(normalizedEmail);
        if (userOpt.isEmpty()) {
            return null;
        }

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setToken(UUID.randomUUID().toString());
        resetToken.setUser(userOpt.get());
        resetToken.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
        resetToken.setUsed(false);
        tokenRepository.save(resetToken);

        log.info("Password reset token generated for {}: {}", normalizedEmail, resetToken.getToken());
        return exposeResetToken ? resetToken.getToken() : null;
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new BadRequestException("New password and confirmation do not match.");
        }

        PasswordResetToken resetToken = tokenRepository.findByToken(request.token().trim())
            .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token."));

        if (resetToken.isUsed() || resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("This password reset token has expired or has already been used.");
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        tokenRepository.save(resetToken);
    }
}
