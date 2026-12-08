package com.medicare.ai.dto;

public record DoctorResponse(Long id, String firstName, String lastName, String specialty,
                             String email, String phone, boolean active) {}
