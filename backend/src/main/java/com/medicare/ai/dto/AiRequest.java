package com.medicare.ai.dto;

import jakarta.validation.constraints.*;

public record AiRequest(@NotBlank @Size(max = 12000) String message) {}
