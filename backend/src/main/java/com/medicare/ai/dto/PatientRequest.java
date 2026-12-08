package com.medicare.ai.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record PatientRequest(@NotBlank @Size(max = 100) String firstName,
                             @NotBlank @Size(max = 100) String lastName,
                             @Past LocalDate birthDate,
                             @Size(max = 30) String phone,
                             @Email @Size(max = 254) String email,
                             Long primaryDoctorId) {}
