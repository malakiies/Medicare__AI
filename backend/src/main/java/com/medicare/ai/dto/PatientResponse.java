package com.medicare.ai.dto;

import java.time.LocalDate;

public record PatientResponse(Long id, String firstName, String lastName, LocalDate birthDate, String phone,
                              String email, boolean archived, Long primaryDoctorId, String primaryDoctorName) {}
