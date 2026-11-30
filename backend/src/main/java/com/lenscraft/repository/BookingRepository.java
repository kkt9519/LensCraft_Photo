package com.lenscraft.repository;

import com.lenscraft.entity.Booking;
import com.lenscraft.entity.BookingStatus;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @EntityGraph(attributePaths = {"user"})
    List<Booking> findByUserId(Long userId, Sort sort);

    @EntityGraph(attributePaths = {"user"})
    Optional<Booking> findDetailedById(Long id);

    @EntityGraph(attributePaths = {"user"})
    List<Booking> findAllBy(Sort sort);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, BookingStatus status);

    long countByStatus(BookingStatus status);
}
