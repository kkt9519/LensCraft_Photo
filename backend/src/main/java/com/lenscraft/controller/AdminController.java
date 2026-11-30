package com.lenscraft.controller;

import com.lenscraft.dto.*;
import com.lenscraft.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final DashboardService dashboardService;
    private final PhotoService photoService;
    private final CategoryService categoryService;
    private final ContactService contactService;
    private final PhotographyCatalogService catalogService;

    public AdminController(
            DashboardService dashboardService,
            PhotoService photoService,
            CategoryService categoryService,
            ContactService contactService,
            PhotographyCatalogService catalogService
    ) {
        this.dashboardService = dashboardService;
        this.photoService = photoService;
        this.categoryService = categoryService;
        this.contactService = contactService;
        this.catalogService = catalogService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminStatsDto>> getStats() {
        return ResponseEntity.ok(ApiResponse.ok("Admin statistics loaded.", dashboardService.getAdminStats()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserDto>>> getUsers() {
        return ResponseEntity.ok(ApiResponse.ok("Users loaded.", dashboardService.getAllUsers()));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserDto>> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody AdminUserUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("User updated successfully.", dashboardService.updateUserByAdmin(id, request)));
    }

    @GetMapping("/photos")
    public ResponseEntity<ApiResponse<List<PhotoDto>>> getPhotos() {
        return ResponseEntity.ok(ApiResponse.ok("All photographs loaded.", dashboardService.getAllPhotosAdmin()));
    }

    @DeleteMapping("/photos/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePhoto(@PathVariable Long id) {
        photoService.deletePhoto(id);
        return ResponseEntity.ok(ApiResponse.ok("Photograph removed successfully."));
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<CategoryDto>> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Category created.", categoryService.createCategory(request)));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<CategoryDto>> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Category updated.", categoryService.updateCategory(id, request)));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.ok(ApiResponse.ok("Category deleted."));
    }

    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<List<BookingDto>>> getBookings() {
        return ResponseEntity.ok(ApiResponse.ok("All bookings loaded.", dashboardService.getAllBookingsAdmin()));
    }

    @GetMapping("/messages")
    public ResponseEntity<ApiResponse<List<ContactMessageDto>>> getMessages() {
        return ResponseEntity.ok(ApiResponse.ok("Contact messages loaded.", contactService.getAllMessages()));
    }

    @PutMapping("/messages/{id}")
    public ResponseEntity<ApiResponse<ContactMessageDto>> updateMessageStatus(
            @PathVariable Long id,
            @Valid @RequestBody ContactStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Message status updated.", contactService.updateMessageStatus(id, request)));
    }

    @DeleteMapping("/messages/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMessage(@PathVariable Long id) {
        contactService.deleteMessage(id);
        return ResponseEntity.ok(ApiResponse.ok("Message deleted."));
    }

    @GetMapping("/services")
    public ResponseEntity<ApiResponse<List<ServiceDto>>> getAllServices() {
        return ResponseEntity.ok(ApiResponse.ok("All services loaded.", catalogService.getAllServices()));
    }

    @PutMapping("/services/{id}")
    public ResponseEntity<ApiResponse<ServiceDto>> updateService(
            @PathVariable Long id,
            @Valid @RequestBody ServiceUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Service updated successfully.", catalogService.updateService(id, request)));
    }
}
