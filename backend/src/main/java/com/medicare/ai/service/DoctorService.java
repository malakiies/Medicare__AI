package com.medicare.ai.service;

import com.medicare.ai.dto.DoctorRequest;
import com.medicare.ai.dto.DoctorResponse;
import com.medicare.ai.entity.Doctor;
import com.medicare.ai.mapper.EntityMapper;
import com.medicare.ai.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DoctorService {

    private final DoctorRepository repo;
    private final AuditService audit;

    public DoctorService(DoctorRepository repo, AuditService audit) {
        this.repo = repo;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> list() {
        return repo.findByActiveTrueOrderByLastNameAsc().stream().map(EntityMapper::toResponse).toList();
    }

    public DoctorResponse create(DoctorRequest r) {
        Doctor d = repo.save(Doctor.builder().firstName(r.firstName().trim()).lastName(r.lastName().trim())
                .specialty(r.specialty().trim()).email(r.email()).phone(r.phone()).build());
        audit.log("DOCTOR_CREATE", "Doctor", d.getId(), null);
        return EntityMapper.toResponse(d);
    }
}
