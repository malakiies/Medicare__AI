package com.medicare.ai.repository;

import com.medicare.ai.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PatientRepository extends JpaRepository<Patient, Long> {

    long countByArchivedFalse();

    @Query("""
        select p from Patient p
        where p.archived = false
          and (lower(p.lastName) like lower(concat('%', :q, '%'))
               or lower(p.firstName) like lower(concat('%', :q, '%')))
        """)
    Page<Patient> search(@Param("q") String q, Pageable pageable);

    /** Contrôle d'accès au niveau objet : un médecin ne voit que ses patients (référent ou rendez-vous). */
    @Query("""
        select p from Patient p
        where p.archived = false
          and (p.primaryDoctor.id = :doctorId
               or exists (select a.id from Appointment a where a.patient = p and a.doctor.id = :doctorId))
          and (lower(p.lastName) like lower(concat('%', :q, '%'))
               or lower(p.firstName) like lower(concat('%', :q, '%')))
        """)
    Page<Patient> searchForDoctor(@Param("doctorId") Long doctorId, @Param("q") String q, Pageable pageable);

    @Query("""
        select count(p) > 0 from Patient p
        where p.id = :patientId
          and (p.primaryDoctor.id = :doctorId
               or exists (select a.id from Appointment a where a.patient = p and a.doctor.id = :doctorId))
        """)
    boolean isVisibleToDoctor(@Param("patientId") Long patientId, @Param("doctorId") Long doctorId);
}
