package com.medicare.ai.dto;

public record UserResponse(Long id, String email, String fullName, String role, boolean active) {}
