package com.medicare.ai.dto;

import java.time.LocalDateTime;

public record DocumentResponse(Long id, String title, String fileName, long sizeBytes, String uploadedBy,
                               LocalDateTime createdAt, String content) {}
