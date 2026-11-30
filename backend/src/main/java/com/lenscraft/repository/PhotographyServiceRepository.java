package com.lenscraft.repository;

import com.lenscraft.entity.PhotographyServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PhotographyServiceRepository extends JpaRepository<PhotographyServiceItem, Long> {
    List<PhotographyServiceItem> findByActiveTrueOrderByDisplayOrderAsc();
    List<PhotographyServiceItem> findAllByOrderByDisplayOrderAsc();
    Optional<PhotographyServiceItem> findBySlugIgnoreCase(String slug);
}
