package com.lenscraft.service;

import com.lenscraft.dto.BookingDto;
import com.lenscraft.dto.BookingRequest;
import com.lenscraft.dto.BookingStatusUpdateRequest;

import java.util.List;

public interface BookingService {
    BookingDto createBooking(BookingRequest request);
    List<BookingDto> getMyBookings();
    BookingDto getBookingById(Long id);
    BookingDto updateBookingStatus(Long id, BookingStatusUpdateRequest request);
}
