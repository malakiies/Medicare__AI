package com.medicare.ai.service;

import com.medicare.ai.dto.AppointmentRequest;
import com.medicare.ai.dto.AppointmentResponse;
import com.medicare.ai.entity.Appointment;
import com.medicare.ai.entity.Doctor;
import com.medicare.ai.entity.Patient;
import com.medicare.ai.enums.AppointmentStatus;
import com.medicare.ai.enums.Role;
import com.medicare.ai.exception.BadRequestException;
import com.medicare.ai.exception.ConflictException;
import com.medicare.ai.exception.NotFoundException;
import com.medicare.ai.mapper.EntityMapper;
import com.medicare.ai.repository.AppointmentRepository;
import com.medicare.ai.repository.DoctorRepository;
import com.medicare.ai.repository.PatientRepository;
import com.medicare.ai.security.CurrentUser;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class AppointmentService {

    private final AppointmentRepository repo;
    private final PatientRepository patients;
    private final DoctorRepository doctors;
    private final PatientService patientService;
    private final CurrentUser currentUser;
    private final AuditService audit;

    public AppointmentService(AppointmentRepository repo, PatientRepository patients, DoctorRepository doctors,
                              PatientService patientService, CurrentUser currentUser, AuditService audit) {
        this.repo = repo;
        this.patients = patients;
        this.doctors = doctors;
        this.patientService = patientService;
        this.currentUser = currentUser;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> list(LocalDateTime from, LocalDateTime to) {
        LocalDateTime f = from != null ? from : LocalDate.now().minusMonths(1).atStartOfDay();
        LocalDateTime t = to != null ? to : LocalDate.now().plusMonths(6).atStartOfDay();
        List<Appointment> result = currentUser.hasRole(Role.DOCTOR)
                ? repo.findInRangeForDoctor(currentUser.doctorId(), f, t)
                : repo.findInRange(f, t);
        return result.stream().map(EntityMapper::toResponse).toList();
    }

    public AppointmentResponse create(AppointmentRequest r) {
        if (!r.endAt().isAfter(r.startAt())) throw new BadRequestException("L'heure de fin doit suivre l'heure de début");
        Doctor doctor;
        if (currentUser.hasRole(Role.DOCTOR)) {
            doctor = doctors.findById(currentUser.doctorId())
                    .orElseThrow(() -> new AccessDeniedException("Aucun profil médecin lié à ce compte"));
        } else {
            if (r.doctorId() == null) throw new BadRequestException("Le médecin est obligatoire");
            doctor = doctors.findById(r.doctorId()).orElseThrow(() -> new NotFoundException("Médecin introuvable"));
        }
        Patient patient = patients.findById(r.patientId()).orElseThrow(() -> new NotFoundException("Patient introuvable"));
        if (patient.isArchived()) throw new BadRequestException("Le dossier patient est archivé");
        if (currentUser.hasRole(Role.DOCTOR)) {
            // un médecin planifie uniquement pour des patients dont il a déjà l'accès
            patientService.findAccessible(patient.getId());
        }
        if (repo.existsOverlap(doctor.getId(), r.startAt(), r.endAt(), -1L)) {
            throw new ConflictException("Ce médecin a déjà un rendez-vous sur ce créneau");
        }
        Appointment a = repo.save(Appointment.builder().patient(patient).doctor(doctor).startAt(r.startAt())
                .endAt(r.endAt()).status(AppointmentStatus.PENDING).reason(r.reason()).build());
        audit.log("APPOINTMENT_CREATE", "Appointment", a.getId(), null);
        return EntityMapper.toResponse(a);
    }

    public AppointmentResponse updateStatus(Long id, AppointmentStatus status) {
        Appointment a = findAccessible(id);
        if (a.getStatus() == AppointmentStatus.CANCELLED || a.getStatus() == AppointmentStatus.COMPLETED) {
            throw new ConflictException("Ce rendez-vous est clôturé et ne peut plus changer de statut");
        }
        a.setStatus(status);
        audit.log("APPOINTMENT_STATUS", "Appointment", id, "status=" + status);
        return EntityMapper.toResponse(a);
    }

    /** Charge un rendez-vous en appliquant le contrôle d'accès (un médecin ne voit que les siens). */
    @Transactional(readOnly = true)
    public Appointment findAccessible(Long id) {
        Appointment a = repo.findById(id).orElseThrow(() -> new NotFoundException("Rendez-vous introuvable"));
        if (currentUser.hasRole(Role.DOCTOR) && !a.getDoctor().getId().equals(currentUser.doctorId())) {
            throw new AccessDeniedException("Accès refusé");
        }
        return a;
    }

    /** Données minimales d'un rendez-vous pour un rappel IA (prénom, médecin, date) ; accès contrôlé. */
    @Transactional(readOnly = true)
    public String reminderData(Long id) {
        Appointment a = findAccessible(id);
        return "Patient first name: %s%nDoctor: Dr. %s (%s)%nDate: %s%nTime: %s".formatted(
                a.getPatient().getFirstName(), a.getDoctor().getLastName(), a.getDoctor().getSpecialty(),
                a.getStartAt().toLocalDate(), a.getStartAt().toLocalTime().withSecond(0).withNano(0));
    }
}
