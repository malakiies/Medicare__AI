package com.medicare.ai.service;

import com.medicare.ai.dto.AppointmentRequest;
import com.medicare.ai.entity.Doctor;
import com.medicare.ai.entity.Patient;
import com.medicare.ai.exception.BadRequestException;
import com.medicare.ai.exception.ConflictException;
import com.medicare.ai.repository.AppointmentRepository;
import com.medicare.ai.repository.DoctorRepository;
import com.medicare.ai.repository.PatientRepository;
import com.medicare.ai.security.CurrentUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock AppointmentRepository repo;
    @Mock PatientRepository patients;
    @Mock DoctorRepository doctors;
    @Mock PatientService patientService;
    @Mock CurrentUser currentUser;
    @Mock AuditService audit;

    AppointmentService service;
    final LocalDateTime start = LocalDateTime.of(2026, 12, 10, 9, 0);

    @BeforeEach
    void setUp() {
        service = new AppointmentService(repo, patients, doctors, patientService, currentUser, audit);
    }

    @Test
    void overlappingSlotIsRejected() {
        Doctor d = Doctor.builder().id(1L).lastName("Martin").build();
        Patient p = Patient.builder().id(2L).build();
        when(doctors.findById(1L)).thenReturn(Optional.of(d));
        when(patients.findById(2L)).thenReturn(Optional.of(p));
        when(currentUser.hasRole(any())).thenReturn(false);
        when(repo.existsOverlap(eq(1L), any(), any(), anyLong())).thenReturn(true);

        var req = new AppointmentRequest(2L, 1L, start, start.plusMinutes(30), "test");
        assertThrows(ConflictException.class, () -> service.create(req));
        verify(repo, never()).save(any());
    }

    @Test
    void endBeforeStartIsRejected() {
        var req = new AppointmentRequest(2L, 1L, start, start.minusMinutes(5), null);
        assertThrows(BadRequestException.class, () -> service.create(req));
    }
}
