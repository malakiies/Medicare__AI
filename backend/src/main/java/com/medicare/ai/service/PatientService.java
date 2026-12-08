package com.medicare.ai.service;

import com.medicare.ai.dto.PageResponse;
import com.medicare.ai.dto.PatientRequest;
import com.medicare.ai.dto.PatientResponse;
import com.medicare.ai.entity.Doctor;
import com.medicare.ai.entity.Patient;
import com.medicare.ai.enums.Role;
import com.medicare.ai.exception.NotFoundException;
import com.medicare.ai.mapper.EntityMapper;
import com.medicare.ai.repository.DoctorRepository;
import com.medicare.ai.repository.PatientRepository;
import com.medicare.ai.security.CurrentUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PatientService {

    private final PatientRepository repo;
    private final DoctorRepository doctors;
    private final CurrentUser currentUser;
    private final AuditService audit;

    public PatientService(PatientRepository repo, DoctorRepository doctors, CurrentUser currentUser, AuditService audit) {
        this.repo = repo;
        this.doctors = doctors;
        this.currentUser = currentUser;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public PageResponse<PatientResponse> search(String q, int page, int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by("lastName", "firstName"));
        String term = q == null ? "" : q.trim();
        Page<Patient> result = currentUser.hasRole(Role.DOCTOR)
                ? repo.searchForDoctor(currentUser.doctorId(), term, pageable)
                : repo.search(term, pageable);
        return PageResponse.of(result, EntityMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public PatientResponse get(Long id) {
        Patient p = findAccessible(id);
        audit.log("PATIENT_VIEW", "Patient", id, null);
        return EntityMapper.toResponse(p);
    }

    /** Charge un patient en appliquant le contrôle d'accès au niveau objet. */
    public Patient findAccessible(Long id) {
        Patient p = repo.findById(id).orElseThrow(() -> new NotFoundException("Patient introuvable"));
        if (currentUser.hasRole(Role.DOCTOR)
                && (p.isArchived() || !repo.isVisibleToDoctor(id, currentUser.doctorId()))) {
            throw new AccessDeniedException("Accès refusé à ce dossier");
        }
        return p;
    }

    public PatientResponse create(PatientRequest r) {
        Patient p = new Patient();
        apply(p, r);
        p = repo.save(p);
        audit.log("PATIENT_CREATE", "Patient", p.getId(), null);
        return EntityMapper.toResponse(p);
    }

    public PatientResponse update(Long id, PatientRequest r) {
        Patient p = repo.findById(id).orElseThrow(() -> new NotFoundException("Patient introuvable"));
        apply(p, r);
        audit.log("PATIENT_UPDATE", "Patient", id, null);
        return EntityMapper.toResponse(p);
    }

    public void archive(Long id) {
        Patient p = repo.findById(id).orElseThrow(() -> new NotFoundException("Patient introuvable"));
        p.setArchived(true);
        audit.log("PATIENT_ARCHIVE", "Patient", id, null);
    }

    private void apply(Patient p, PatientRequest r) {
        p.setFirstName(r.firstName().trim());
        p.setLastName(r.lastName().trim());
        p.setBirthDate(r.birthDate());
        p.setPhone(r.phone());
        p.setEmail(r.email());
        Doctor d = null;
        if (r.primaryDoctorId() != null) {
            d = doctors.findById(r.primaryDoctorId()).orElseThrow(() -> new NotFoundException("Médecin introuvable"));
        }
        p.setPrimaryDoctor(d);
    }
}
