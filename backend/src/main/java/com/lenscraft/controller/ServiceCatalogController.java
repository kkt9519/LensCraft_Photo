package com.lenscraft.controller;

import com.lenscraft.dto.ApiResponse;
import com.lenscraft.dto.ServiceDto;
import com.lenscraft.service.PhotographyCatalogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServiceCatalogController {

    private final PhotographyCatalogService catalogService;

    public ServiceCatalogController(PhotographyCatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ServiceDto>>> getServices() {
        return ResponseEntity.ok(ApiResponse.ok("Photography services loaded.", catalogService.getActiveServices()));
    }
}
