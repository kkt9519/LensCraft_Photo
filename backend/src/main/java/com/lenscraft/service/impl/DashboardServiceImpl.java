package com.lenscraft.service.impl;

import com.lenscraft.dto.*;
import com.lenscraft.entity.BookingStatus;
import com.lenscraft.entity.Photo;
import com.lenscraft.entity.User;
import com.lenscraft.exception.BadRequestException;
import com.lenscraft.exception.ResourceNotFoundException;
import com.lenscraft.repository.*;
import com.lenscraft.security.SecurityUtil;
import com.lenscraft.service.DashboardService;
import com.lenscraft.util.DtoMapper;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardServiceImpl implements DashboardService {

    private final UserRepository userRepository;
    private final PhotoRepository photoRepository;
    private final BookingRepository bookingRepository;
    private final CategoryRepository categoryRepository;
    private final ContactMessageRepository contactMessageRepository;
    private final SecurityUtil securityUtil;

    public DashboardServiceImpl(
            UserRepository userRepository,
            PhotoRepository photoRepository,
            BookingRepository bookingRepository,
            CategoryRepository categoryRepository,
            ContactMessageRepository contactMessageRepository,
            SecurityUtil securityUtil
    ) {
        this.userRepository = userRepository;
        this.photoRepository = photoRepository;
        this.bookingRepository = bookingRepository;
        this.categoryRepository = categoryRepository;
        this.contactMessageRepository = contactMessageRepository;
        this.securityUtil = securityUtil;
    }

    @Override
    @Transactional(readOnly = true)
    public UserDashboardDto getUserDashboard() {
        User currentUser = securityUtil.getCurrentUser();
        Long userId = currentUser.getId();

        List<Photo> userPhotos = photoRepository.findByUserId(userId, Sort.by(Sort.Direction.DESC, "createdAt"));
        long totalPhotos = userPhotos.size();
        long totalBookings = bookingRepository.countByUserId(userId);
        long pendingBookings = bookingRepository.countByUserIdAndStatus(userId, BookingStatus.PENDING);

        List<PhotoDto> recentPhotos = userPhotos.stream()
            .limit(6)
            .map(DtoMapper::toPhotoDto)
            .toList();

        Map<Long, Long> countsByCategory = userPhotos.stream()
            .collect(Collectors.groupingBy(p -> p.getCategory().getId(), Collectors.counting()));

        List<CategoryCountDto> categoryOverview = categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "name"))
            .stream()
            .map(cat -> new CategoryCountDto(
                cat.getId(),
                cat.getName(),
                countsByCategory.getOrDefault(cat.getId(), 0L)
            ))
            .toList();

        return new UserDashboardDto(totalPhotos, totalBookings, pendingBookings, recentPhotos, categoryOverview);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminStatsDto getAdminStats() {
        return new AdminStatsDto(
            userRepository.count(),
            photoRepository.count(),
            bookingRepository.count(),
            bookingRepository.countByStatus(BookingStatus.PENDING),
            contactMessageRepository.count()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers() {
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
            .stream()
            .map(DtoMapper::toUserDto)
            .toList();
    }

    @Override
    @Transactional
    public UserDto updateUserByAdmin(Long userId, AdminUserUpdateRequest request) {
        User currentAdmin = securityUtil.getCurrentUser();
        if (currentAdmin.getId().equals(userId) && !Boolean.TRUE.equals(request.active())) {
            throw new BadRequestException("You cannot deactivate your own administrator account.");
        }
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setRole(request.role());
        user.setActive(request.active());
        return DtoMapper.toUserDto(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PhotoDto> getAllPhotosAdmin() {
        return photoRepository.findAllDetailed(Sort.by(Sort.Direction.DESC, "createdAt"))
            .stream()
            .map(DtoMapper::toPhotoDto)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingDto> getAllBookingsAdmin() {
        return bookingRepository.findAllBy(Sort.by(Sort.Direction.DESC, "createdAt"))
            .stream()
            .map(DtoMapper::toBookingDto)
            .toList();
    }
}
