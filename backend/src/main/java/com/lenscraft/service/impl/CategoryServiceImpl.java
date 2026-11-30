package com.lenscraft.service.impl;

import com.lenscraft.dto.CategoryDto;
import com.lenscraft.dto.CategoryRequest;
import com.lenscraft.entity.Category;
import com.lenscraft.exception.BadRequestException;
import com.lenscraft.exception.DuplicateResourceException;
import com.lenscraft.exception.ResourceNotFoundException;
import com.lenscraft.repository.CategoryRepository;
import com.lenscraft.repository.PhotoRepository;
import com.lenscraft.service.CategoryService;
import com.lenscraft.util.DtoMapper;
import com.lenscraft.util.SlugUtil;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final PhotoRepository photoRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository, PhotoRepository photoRepository) {
        this.categoryRepository = categoryRepository;
        this.photoRepository = photoRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "name"))
            .stream()
            .map(cat -> DtoMapper.toCategoryDto(cat, photoRepository.countByCategoryId(cat.getId())))
            .toList();
    }

    @Override
    @Transactional
    public CategoryDto createCategory(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Category '" + name + "' already exists.");
        }
        String slug = SlugUtil.toSlug(name);
        if (slug.isBlank()) {
            throw new BadRequestException("Invalid category name.");
        }

        Category category = new Category();
        category.setName(name);
        category.setSlug(slug);
        category.setDescription(request.description() != null ? request.description().trim() : null);
        Category saved = categoryRepository.save(category);
        return DtoMapper.toCategoryDto(saved, 0);
    }

    @Override
    @Transactional
    public CategoryDto updateCategory(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found."));

        String name = request.name().trim();
        categoryRepository.findByNameIgnoreCase(name).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new DuplicateResourceException("Category '" + name + "' already exists.");
            }
        });

        category.setName(name);
        category.setSlug(SlugUtil.toSlug(name));
        category.setDescription(request.description() != null ? request.description().trim() : null);
        Category saved = categoryRepository.save(category);
        return DtoMapper.toCategoryDto(saved, photoRepository.countByCategoryId(saved.getId()));
    }

    @Override
    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        long photoCount = photoRepository.countByCategoryId(id);
        if (photoCount > 0) {
            throw new BadRequestException("Cannot delete category while " + photoCount + " photograph(s) are assigned to it.");
        }
        categoryRepository.delete(category);
    }
}
