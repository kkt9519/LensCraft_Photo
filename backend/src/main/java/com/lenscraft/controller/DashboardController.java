package com.lenscraft.controller;

import com.lenscraft.dto.ApiResponse;
import com.lenscraft.dto.UserDashboardDto;
import com.lenscraft.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<UserDashboardDto>> getSummary() {
        return ResponseEntity.ok(ApiResponse.ok("Dashboard summary loaded.", dashboardService.getUserDashboard()));
    }
}
