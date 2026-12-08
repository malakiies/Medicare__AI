package com.medicare.ai.controller;

import com.medicare.ai.dto.*;
import com.medicare.ai.service.AiService;
import com.medicare.ai.service.DashboardService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@PreAuthorize("hasAnyRole('ADMIN','DOCTOR','SECRETARY')")
public class AiController {

    private final AiService aiService;
    private final DashboardService dashboard;

    public AiController(AiService aiService, DashboardService dashboard) {
        this.aiService = aiService;
        this.dashboard = dashboard;
    }

    @PostMapping("/chat")
    public AiResponse chat(@Valid @RequestBody AiRequest request) { return aiService.chat(request.message()); }

    @PostMapping("/summarize")
    public AiResponse summarize(@Valid @RequestBody AiRequest request) { return aiService.summarize(request.message()); }

    @PostMapping("/reminder/{appointmentId}")
    public AiResponse reminder(@PathVariable Long appointmentId) { return aiService.reminder(appointmentId); }

    @PostMapping("/report")
    @PreAuthorize("hasRole('ADMIN')")
    public AiResponse report() { return aiService.report(dashboard.stats()); }
}
