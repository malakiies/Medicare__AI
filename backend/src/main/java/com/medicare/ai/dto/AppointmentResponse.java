package com.medicare.ai.dto;

import com.medicare.ai.enums.AppointmentStatus;
import java.time.LocalDateTime;

public record AppointmentResponse(Long id, Long patientId, String patientName, Long doctorId, String doctorName,
                                  LocalDateTime startAt, LocalDateTime endAt, AppointmentStatus status, String reason) {}
