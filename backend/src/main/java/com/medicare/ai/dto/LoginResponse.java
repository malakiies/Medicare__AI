package com.medicare.ai.dto;

public record LoginResponse(String token, String role, String email, String fullName, long expiresInMs) {}
