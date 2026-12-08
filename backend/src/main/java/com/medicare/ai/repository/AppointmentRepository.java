package com.medicare.ai.repository;

import com.medicare.ai.entity.Appointment;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Query("""
        select a from Appointment a join fetch a.patient join fetch a.doctor
        where a.startAt >= :from and a.startAt < :to order by a.startAt
        """)
    List<Appointment> findInRange(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("""
        select a from Appointment a join fetch a.patient join fetch a.doctor
        where a.doctor.id = :doctorId and a.startAt >= :from and a.startAt < :to order by a.startAt
        """)
    List<Appointment> findInRangeForDoctor(@Param("doctorId") Long doctorId,
                                           @Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("""
        select a from Appointment a join fetch a.patient join fetch a.doctor
        where a.startAt >= :now and a.status <> com.medicare.ai.enums.AppointmentStatus.CANCELLED
        order by a.startAt
        """)
    List<Appointment> findUpcoming(@Param("now") LocalDateTime now, Pageable pageable);

    /** Détection de conflit : même médecin, créneaux qui se chevauchent, hors rendez-vous annulés. */
    @Query("""
        select count(a) > 0 from Appointment a
        where a.doctor.id = :doctorId
          and a.status <> com.medicare.ai.enums.AppointmentStatus.CANCELLED
          and a.startAt < :endAt and a.endAt > :startAt
          and a.id <> :excludeId
        """)
    boolean existsOverlap(@Param("doctorId") Long doctorId, @Param("startAt") LocalDateTime startAt,
                          @Param("endAt") LocalDateTime endAt, @Param("excludeId") Long excludeId);

    @Query("select a.status, count(a) from Appointment a group by a.status")
    List<Object[]> countByStatus();
}
