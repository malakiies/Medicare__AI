package com.medicare.ai.dto;

public record AiResponse(String response, boolean requiresHumanValidation, String notice) {}
