package com.lenscraft.repository;

import com.lenscraft.entity.Photo;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PhotoRepository extends JpaRepository<Photo, Long> {

    @EntityGraph(attributePaths = {"user", "category"})
    List<Photo> findByUserId(Long userId, Sort sort);

    @EntityGraph(attributePaths = {"user", "category"})
    List<Photo> findByIsPublicTrue(Sort sort);

    @EntityGraph(attributePaths = {"user", "category"})
    @Query("SELECT p FROM Photo p WHERE p.isPublic = true AND LOWER(p.category.name) = LOWER(:categoryName)")
    List<Photo> findPublicByCategoryName(@Param("categoryName") String categoryName, Sort sort);

    @EntityGraph(attributePaths = {"user", "category"})
    @Query("SELECT p FROM Photo p WHERE p.id = :id")
    Optional<Photo> findDetailedById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"user", "category"})
    @Query("SELECT p FROM Photo p")
    List<Photo> findAllDetailed(Sort sort);

    long countByUserId(Long userId);

    long countByIsPublicTrue();

    long countByCategoryId(Long categoryId);
}
