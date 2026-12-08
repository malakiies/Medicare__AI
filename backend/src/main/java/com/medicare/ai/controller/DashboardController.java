package com.medicare.ai.controller;

import com.medicare.ai.dto.DashboardStats;
import com.medicare.ai.service.DashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@PreAuthorize("hasRole('ADMIN')")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) { this.service = service; }

    @GetMapping("/stats")
    public DashboardStats stats() { return service.stats(); }
}
