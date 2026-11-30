package com.lenscraft.service;

import com.lenscraft.dto.ServiceDto;
import com.lenscraft.dto.ServiceUpdateRequest;

import java.util.List;

public interface PhotographyCatalogService {
    List<ServiceDto> getActiveServices();
    List<ServiceDto> getAllServices();
    ServiceDto updateService(Long id, ServiceUpdateRequest request);
}
