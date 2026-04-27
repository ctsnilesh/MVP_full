package com.civic.report.controller;

import com.civic.report.dto.response.AnalyticsResponse;
import com.civic.report.dto.response.ApiResponse;
import com.civic.report.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','STAFF')")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AnalyticsResponse>> dashboard(
            @RequestParam(required = false) Long departmentId) {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getDashboardStats(departmentId)));
    }
}
