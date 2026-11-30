package com.lenscraft.service.impl;

import com.lenscraft.dto.ServiceDto;
import com.lenscraft.dto.ServiceUpdateRequest;
import com.lenscraft.entity.PhotographyServiceItem;
import com.lenscraft.exception.ResourceNotFoundException;
import com.lenscraft.repository.PhotographyServiceRepository;
import com.lenscraft.service.PhotographyCatalogService;
import com.lenscraft.util.DtoMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PhotographyCatalogServiceImpl implements PhotographyCatalogService {

    private final PhotographyServiceRepository serviceRepository;

    public PhotographyCatalogServiceImpl(PhotographyServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServiceDto> getActiveServices() {
        return serviceRepository.findByActiveTrueOrderByDisplayOrderAsc()
            .stream()
            .map(DtoMapper::toServiceDto)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServiceDto> getAllServices() {
        return serviceRepository.findAllByOrderByDisplayOrderAsc()
            .stream()
            .map(DtoMapper::toServiceDto)
            .toList();
    }

    @Override
    @Transactional
    public ServiceDto updateService(Long id, ServiceUpdateRequest request) {
        PhotographyServiceItem item = serviceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Photography service not found."));
        item.setTitle(request.title().trim());
        item.setDescription(request.description().trim());
        item.setStartingPrice(request.startingPrice());
        if (request.durationLabel() != null) {
            item.setDurationLabel(request.durationLabel().trim());
        }
        if (request.deliverables() != null) {
            item.setDeliverables(request.deliverables().trim());
        }
        if (request.active() != null) {
            item.setActive(request.active());
        }
        return DtoMapper.toServiceDto(serviceRepository.save(item));
    }
}
