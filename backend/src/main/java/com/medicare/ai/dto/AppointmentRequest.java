package com.medicare.ai.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

/** doctorId est ignoré pour un médecin : il planifie toujours pour lui-même. */
public record AppointmentRequest(@NotNull Long patientId, Long doctorId,
                                 @NotNull LocalDateTime startAt, @NotNull LocalDateTime endAt,
                                 @Size(max = 200) String reason) {}
