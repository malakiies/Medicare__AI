package com.medicare.ai.dto;

import jakarta.validation.constraints.*;

public record DoctorRequest(@NotBlank @Size(max = 100) String firstName,
                            @NotBlank @Size(max = 100) String lastName,
                            @NotBlank @Size(max = 100) String specialty,
                            @Email @Size(max = 254) String email,
                            @Size(max = 30) String phone) {}
