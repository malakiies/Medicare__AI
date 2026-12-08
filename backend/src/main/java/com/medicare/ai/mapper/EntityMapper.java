package com.medicare.ai.mapper;

import com.medicare.ai.dto.*;
import com.medicare.ai.entity.*;

/** Conversion entités -> DTO (les entités JPA ne sont jamais exposées directement). */
public final class EntityMapper {

    private EntityMapper() {}

    public static UserResponse toResponse(User u) {
        return new UserResponse(u.getId(), u.getEmail(), u.getFullName(), u.getRole().name(), u.isActive());
    }

    public static DoctorResponse toResponse(Doctor d) {
        return new DoctorResponse(d.getId(), d.getFirstName(), d.getLastName(), d.getSpecialty(),
                d.getEmail(), d.getPhone(), d.isActive());
    }

    public static String doctorName(Doctor d) {
        return "Dr. " + d.getLastName();
    }

    public static PatientResponse toResponse(Patient p) {
        Doctor d = p.getPrimaryDoctor();
        return new PatientResponse(p.getId(), p.getFirstName(), p.getLastName(), p.getBirthDate(), p.getPhone(),
                p.getEmail(), p.isArchived(), d == null ? null : d.getId(), d == null ? null : doctorName(d));
    }

    public static AppointmentResponse toResponse(Appointment a) {
        return new AppointmentResponse(a.getId(), a.getPatient().getId(),
                a.getPatient().getFirstName() + " " + a.getPatient().getLastName(),
                a.getDoctor().getId(), doctorName(a.getDoctor()),
                a.getStartAt(), a.getEndAt(), a.getStatus(), a.getReason());
    }

    public static DocumentResponse toResponse(Document d, boolean withContent) {
        return new DocumentResponse(d.getId(), d.getTitle(), d.getFileName(), d.getSizeBytes(), d.getUploadedBy(),
                d.getCreatedAt(), withContent ? d.getContent() : null);
    }

    public static AuditLogResponse toResponse(AuditLog l) {
        return new AuditLogResponse(l.getId(), l.getUserEmail(), l.getAction(), l.getEntityType(), l.getEntityId(),
                l.getDetails(), l.getCreatedAt());
    }
}
