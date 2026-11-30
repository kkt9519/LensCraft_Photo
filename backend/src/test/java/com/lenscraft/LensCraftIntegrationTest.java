package com.lenscraft;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LensCraftIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void publicPortfolioAndServicesAreSeeded() throws Exception {
        mockMvc.perform(get("/api/photos/public"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(20)));

        mockMvc.perform(get("/api/services"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.length()").value(7));

        mockMvc.perform(get("/api/categories"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(7)));
    }

    @Test
    void corsAllowsLocalhostVitePortsAndRejectsExternalOrigins() throws Exception {
        String payload5174 = objectMapper.writeValueAsString(Map.of(
            "fullName", "Cors 5174 User",
            "email", "cors5174@example.com",
            "password", "CorsPass123",
            "confirmPassword", "CorsPass123"
        ));

        mockMvc.perform(post("/api/auth/register")
                .header("Origin", "http://localhost:5174")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload5174))
            .andExpect(status().isCreated())
            .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5174"))
            .andExpect(header().string("Access-Control-Allow-Credentials", "true"));

        String payloadIpv6 = objectMapper.writeValueAsString(Map.of(
            "fullName", "Cors IPv6 User",
            "email", "corsipv6@example.com",
            "password", "CorsPass123",
            "confirmPassword", "CorsPass123"
        ));

        mockMvc.perform(post("/api/auth/register")
                .header("Origin", "http://[::1]:5174")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payloadIpv6))
            .andExpect(status().isCreated())
            .andExpect(header().string("Access-Control-Allow-Origin", "http://[::1]:5174"));

        mockMvc.perform(post("/api/auth/register")
                .header("Origin", "https://untrusted.example.com")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload5174))
            .andExpect(status().isForbidden());
    }

    @Test
    void fullAuthPhotoOwnershipBookingAndAdminFlow() throws Exception {
        // 1. Register user A
        String regPayloadA = objectMapper.writeValueAsString(Map.of(
            "fullName", "Alice Photographer",
            "email", "alice@example.com",
            "password", "AlicePass123",
            "confirmPassword", "AlicePass123"
        ));

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(regPayloadA))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.email").value("alice@example.com"));

        // Duplicate email must fail with 409
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(regPayloadA))
            .andExpect(status().isConflict());

        // Bad credentials must fail with 401
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", "alice@example.com",
                    "password", "WrongPassword1",
                    "rememberMe", false
                ))))
            .andExpect(status().isUnauthorized());

        // Login Alice
        MvcResult loginResA = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", "alice@example.com",
                    "password", "AlicePass123",
                    "rememberMe", true
                ))))
            .andExpect(status().isOk())
            .andExpect(cookie().exists("lenscraft_token"))
            .andReturn();

        Cookie aliceCookie = loginResA.getResponse().getCookie("lenscraft_token");
        assertThat(aliceCookie).isNotNull();

        // /api/auth/me returns Alice
        mockMvc.perform(get("/api/auth/me").cookie(aliceCookie))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.fullName").value("Alice Photographer"));

        // Unauthenticated /api/photos/my-photos must fail with 401
        mockMvc.perform(get("/api/photos/my-photos"))
            .andExpect(status().isUnauthorized());

        // 2. Upload valid PNG photo (magic bytes 89 50 4E 47)
        byte[] pngBytes = new byte[]{(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D};
        MockMultipartFile validPng = new MockMultipartFile("file", "sunset.png", "image/png", pngBytes);

        MvcResult uploadRes = mockMvc.perform(multipart("/api/photos/upload")
                .file(validPng)
                .param("title", "Alice Private Frame")
                .param("description", "Test private photograph")
                .param("categoryId", "1")
                .param("location", "Seattle, WA")
                .param("isPublic", "false")
                .cookie(aliceCookie))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.title").value("Alice Private Frame"))
            .andExpect(jsonPath("$.data.isPublic").value(false))
            .andReturn();

        JsonNode uploadJson = objectMapper.readTree(uploadRes.getResponse().getContentAsString());
        long photoId = uploadJson.path("data").path("id").asLong();

        // Unsupported file extension must fail with 400
        MockMultipartFile invalidFile = new MockMultipartFile("file", "bad.txt", "text/plain", "hello".getBytes());
        mockMvc.perform(multipart("/api/photos/upload")
                .file(invalidFile)
                .param("title", "Bad File")
                .param("categoryId", "1")
                .cookie(aliceCookie))
            .andExpect(status().isBadRequest());

        // Spoofed extension with non-image bytes must fail with 400
        MockMultipartFile spoofedJpg = new MockMultipartFile("file", "fake.jpg", "image/jpeg", "not-an-image".getBytes());
        mockMvc.perform(multipart("/api/photos/upload")
                .file(spoofedJpg)
                .param("title", "Spoofed Image")
                .param("categoryId", "1")
                .cookie(aliceCookie))
            .andExpect(status().isBadRequest());

        // Private photo must NOT be accessible anonymously
        mockMvc.perform(get("/api/photos/" + photoId))
            .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/photos/" + photoId + "/file"))
            .andExpect(status().isUnauthorized());

        // Owner CAN read private photo and file
        mockMvc.perform(get("/api/photos/" + photoId).cookie(aliceCookie))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.title").value("Alice Private Frame"));
        mockMvc.perform(get("/api/photos/" + photoId + "/file").cookie(aliceCookie))
            .andExpect(status().isOk())
            .andExpect(content().contentType("image/png"));

        // Owner CAN edit photo details
        mockMvc.perform(put("/api/photos/" + photoId)
                .cookie(aliceCookie)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Alice Edited Frame",
                    "description", "Updated description",
                    "categoryId", 2,
                    "location", "Portland, OR",
                    "isPublic", false
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.title").value("Alice Edited Frame"))
            .andExpect(jsonPath("$.data.categoryName").value("Portrait"));

        // Register & login Bob -> must NOT access or modify Alice's private photo
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "fullName", "Bob User",
                    "email", "bob@example.com",
                    "password", "BobPass123",
                    "confirmPassword", "BobPass123"
                ))))
            .andExpect(status().isCreated());

        MvcResult loginResB = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", "bob@example.com",
                    "password", "BobPass123",
                    "rememberMe", false
                ))))
            .andExpect(status().isOk())
            .andReturn();
        Cookie bobCookie = loginResB.getResponse().getCookie("lenscraft_token");

        mockMvc.perform(get("/api/photos/" + photoId).cookie(bobCookie))
            .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/photos/" + photoId + "/file").cookie(bobCookie))
            .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/photos/" + photoId).cookie(bobCookie))
            .andExpect(status().isForbidden());

        // Normal user must be rejected from admin routes
        mockMvc.perform(get("/api/admin/stats").cookie(aliceCookie))
            .andExpect(status().isForbidden());

        // 3. Create booking as Alice
        MvcResult bookingRes = mockMvc.perform(post("/api/bookings")
                .cookie(aliceCookie)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "customerName", "Alice Photographer",
                    "email", "alice@example.com",
                    "phoneNumber", "+1 555-0102",
                    "photographyService", "Portrait Photography",
                    "preferredDate", LocalDate.now().plusDays(14).toString(),
                    "location", "Portland, OR",
                    "additionalMessage", "Natural light session"
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.status").value("PENDING"))
            .andReturn();

        long bookingId = objectMapper.readTree(bookingRes.getResponse().getContentAsString())
            .path("data").path("id").asLong();

        // User dashboard summary reflects 1 photo, 1 booking, 1 pending booking
        mockMvc.perform(get("/api/dashboard/summary").cookie(aliceCookie))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalPhotos").value(1))
            .andExpect(jsonPath("$.data.totalBookings").value(1))
            .andExpect(jsonPath("$.data.pendingBookings").value(1));

        // Bob cannot view Alice's booking
        mockMvc.perform(get("/api/bookings/" + bookingId).cookie(bobCookie))
            .andExpect(status().isForbidden());

        // Alice cannot approve her own booking
        mockMvc.perform(put("/api/bookings/" + bookingId + "/status")
                .cookie(aliceCookie)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"APPROVED\"}"))
            .andExpect(status().isForbidden());

        // Owner deletes photo
        mockMvc.perform(delete("/api/photos/" + photoId).cookie(aliceCookie))
            .andExpect(status().isOk());
        mockMvc.perform(get("/api/photos/" + photoId).cookie(aliceCookie))
            .andExpect(status().isNotFound());

        // 4. Login Admin and approve booking + access admin stats + manage category & service price
        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", "admin@lenscraft.studio",
                    "password", "TestAdmin!123",
                    "rememberMe", false
                ))))
            .andExpect(status().isOk())
            .andReturn();
        Cookie adminCookie = adminLogin.getResponse().getCookie("lenscraft_token");

        mockMvc.perform(get("/api/admin/stats").cookie(adminCookie))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalUsers").value(org.hamcrest.Matchers.greaterThanOrEqualTo(3)));

        mockMvc.perform(put("/api/bookings/" + bookingId + "/status")
                .cookie(adminCookie)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"APPROVED\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("APPROVED"));

        // 5. Contact submission & admin retrieval
        mockMvc.perform(post("/api/contact")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", "Visitor Sam",
                    "email", "sam@example.com",
                    "subject", "Wedding availability",
                    "message", "Hello, are you available in autumn for an intimate ceremony?"
                ))))
            .andExpect(status().isCreated());

        mockMvc.perform(get("/api/admin/messages").cookie(adminCookie))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.length()").value(1));

        // 6. Forgot password & reset password flow
        MvcResult forgotRes = mockMvc.perform(post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"bob@example.com\"}"))
            .andExpect(status().isOk())
            .andReturn();
        String resetToken = objectMapper.readTree(forgotRes.getResponse().getContentAsString())
            .path("data").path("resetToken").asText();
        assertThat(resetToken).isNotBlank();

        mockMvc.perform(post("/api/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "token", resetToken,
                    "newPassword", "BobNewPass123",
                    "confirmPassword", "BobNewPass123"
                ))))
            .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", "bob@example.com",
                    "password", "BobNewPass123",
                    "rememberMe", false
                ))))
            .andExpect(status().isOk());

        // 7. Logout clears cookie
        mockMvc.perform(post("/api/auth/logout").cookie(aliceCookie))
            .andExpect(status().isOk())
            .andExpect(cookie().maxAge("lenscraft_token", 0));
    }
}
