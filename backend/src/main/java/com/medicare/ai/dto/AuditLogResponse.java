package com.medicare.ai.dto;

import java.time.LocalDateTime;

public record AuditLogResponse(Long id, String userEmail, String action, String entityType, Long entityId,
                               String details, LocalDateTime createdAt) {}
