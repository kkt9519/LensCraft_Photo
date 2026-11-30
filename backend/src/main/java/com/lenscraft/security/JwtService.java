package com.lenscraft.security;

import com.lenscraft.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Date;

@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);

    private final SecretKey signingKey;
    private final long expirationMs;
    private final long rememberMeExpirationMs;
    private final String cookieName;
    private final boolean cookieSecure;

    public JwtService(
            @Value("${app.jwt.secret:}") String jwtSecret,
            @Value("${app.jwt.expiration-ms:86400000}") long expirationMs,
            @Value("${app.jwt.remember-me-expiration-ms:604800000}") long rememberMeExpirationMs,
            @Value("${app.jwt.cookie-name:lenscraft_token}") String cookieName,
            @Value("${app.jwt.cookie-secure:false}") boolean cookieSecure
    ) {
        this.signingKey = buildSigningKey(jwtSecret);
        this.expirationMs = expirationMs;
        this.rememberMeExpirationMs = rememberMeExpirationMs;
        this.cookieName = cookieName;
        this.cookieSecure = cookieSecure;
    }

    private SecretKey buildSigningKey(String jwtSecret) {
        if (jwtSecret == null || jwtSecret.isBlank()) {
            log.warn("JWT_SECRET environment variable is not set. Generating an ephemeral HS256 signing key for this session.");
            return Jwts.SIG.HS256.key().build();
        }
        byte[] keyBytes;
        try {
            keyBytes = Decoders.BASE64.decode(jwtSecret.trim());
            if (keyBytes.length < 32) {
                keyBytes = sha256(jwtSecret.trim().getBytes(StandardCharsets.UTF_8));
            }
        } catch (IllegalArgumentException ex) {
            byte[] raw = jwtSecret.trim().getBytes(StandardCharsets.UTF_8);
            keyBytes = raw.length >= 32 ? raw : sha256(raw);
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }

    private byte[] sha256(byte[] input) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(input);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    public String generateToken(User user, boolean rememberMe) {
        long ttl = rememberMe ? rememberMeExpirationMs : expirationMs;
        Date now = new Date();
        Date expiry = new Date(now.getTime() + ttl);

        return Jwts.builder()
            .subject(user.getEmail())
            .claim("uid", user.getId())
            .claim("role", user.getRole().name())
            .issuedAt(now)
            .expiration(expiry)
            .signWith(signingKey)
            .compact();
    }

    public String extractEmail(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean isTokenValid(String token) {
        try {
            Claims claims = parseClaims(token);
            return claims.getExpiration() != null && claims.getExpiration().after(new Date());
        } catch (JwtException | IllegalArgumentException ex) {
            return false;
        }
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    public ResponseCookie buildAuthCookie(String token, boolean rememberMe) {
        long maxAgeSeconds = (rememberMe ? rememberMeExpirationMs : expirationMs) / 1000;
        return ResponseCookie.from(cookieName, token)
            .httpOnly(true)
            .secure(cookieSecure)
            .path("/")
            .sameSite("Lax")
            .maxAge(maxAgeSeconds)
            .build();
    }

    public ResponseCookie buildClearAuthCookie() {
        return ResponseCookie.from(cookieName, "")
            .httpOnly(true)
            .secure(cookieSecure)
            .path("/")
            .sameSite("Lax")
            .maxAge(0)
            .build();
    }

    public String getCookieName() {
        return cookieName;
    }
}
