package com.lenscraft.controller;

import com.lenscraft.dto.ApiResponse;
import com.lenscraft.dto.BookingDto;
import com.lenscraft.dto.BookingRequest;
import com.lenscraft.dto.BookingStatusUpdateRequest;
import com.lenscraft.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BookingDto>> createBooking(@Valid @RequestBody BookingRequest request) {
        BookingDto created = bookingService.createBooking(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Booking request submitted successfully.", created));
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<ApiResponse<List<BookingDto>>> getMyBookings() {
        return ResponseEntity.ok(ApiResponse.ok("Bookings retrieved.", bookingService.getMyBookings()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingDto>> getBookingById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Booking loaded.", bookingService.getBookingById(id)));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BookingDto>> updateBookingStatus(
            @PathVariable Long id,
            @Valid @RequestBody BookingStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            "Booking status updated to " + request.status() + ".",
            bookingService.updateBookingStatus(id, request)
        ));
    }
}
