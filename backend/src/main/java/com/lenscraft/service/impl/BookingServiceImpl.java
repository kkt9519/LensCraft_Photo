package com.lenscraft.service.impl;

import com.lenscraft.dto.BookingDto;
import com.lenscraft.dto.BookingRequest;
import com.lenscraft.dto.BookingStatusUpdateRequest;
import com.lenscraft.entity.Booking;
import com.lenscraft.entity.BookingStatus;
import com.lenscraft.entity.User;
import com.lenscraft.exception.ForbiddenException;
import com.lenscraft.exception.ResourceNotFoundException;
import com.lenscraft.repository.BookingRepository;
import com.lenscraft.security.SecurityUtil;
import com.lenscraft.service.BookingService;
import com.lenscraft.util.DtoMapper;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final SecurityUtil securityUtil;

    public BookingServiceImpl(BookingRepository bookingRepository, SecurityUtil securityUtil) {
        this.bookingRepository = bookingRepository;
        this.securityUtil = securityUtil;
    }

    @Override
    @Transactional
    public BookingDto createBooking(BookingRequest request) {
        User currentUser = securityUtil.getCurrentUser();

        Booking booking = new Booking();
        booking.setCustomerName(request.customerName().trim());
        booking.setEmail(request.email().trim().toLowerCase(Locale.ENGLISH));
        booking.setPhoneNumber(request.phoneNumber().trim());
        booking.setPhotographyService(request.photographyService().trim());
        booking.setPreferredDate(request.preferredDate());
        booking.setLocation(request.location().trim());
        booking.setAdditionalMessage(request.additionalMessage() != null ? request.additionalMessage().trim() : null);
        booking.setStatus(BookingStatus.PENDING);
        booking.setUser(currentUser);

        Booking saved = bookingRepository.save(booking);
        return DtoMapper.toBookingDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingDto> getMyBookings() {
        User currentUser = securityUtil.getCurrentUser();
        return bookingRepository.findByUserId(currentUser.getId(), Sort.by(Sort.Direction.DESC, "createdAt"))
            .stream()
            .map(DtoMapper::toBookingDto)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public BookingDto getBookingById(Long id) {
        Booking booking = bookingRepository.findDetailedById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));

        User currentUser = securityUtil.getCurrentUser();
        if (!booking.getUser().getId().equals(currentUser.getId()) && !securityUtil.isAdmin(currentUser)) {
            throw new ForbiddenException("You can only view your own bookings.");
        }

        return DtoMapper.toBookingDto(booking);
    }

    @Override
    @Transactional
    public BookingDto updateBookingStatus(Long id, BookingStatusUpdateRequest request) {
        Booking booking = bookingRepository.findDetailedById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
        booking.setStatus(request.status());
        Booking saved = bookingRepository.save(booking);
        return DtoMapper.toBookingDto(saved);
    }
}
