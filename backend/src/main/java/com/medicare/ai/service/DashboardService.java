package com.medicare.ai.service;

import com.medicare.ai.dto.DashboardStats;
import com.medicare.ai.dto.DashboardStats.DayCount;
import com.medicare.ai.entity.Appointment;
import com.medicare.ai.enums.AppointmentStatus;
import com.medicare.ai.mapper.EntityMapper;
import com.medicare.ai.repository.AppointmentRepository;
import com.medicare.ai.repository.DoctorRepository;
import com.medicare.ai.repository.PatientRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final String[] DAYS = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};

    private final PatientRepository patients;
    private final DoctorRepository doctors;
    private final AppointmentRepository appointments;
    private final AuditService audit;

    public DashboardService(PatientRepository patients, DoctorRepository doctors, AppointmentRepository appointments,
                            AuditService audit) {
        this.patients = patients;
        this.doctors = doctors;
        this.appointments = appointments;
        this.audit = audit;
    }

    public DashboardStats stats() {
        LocalDate today = LocalDate.now();
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        List<Appointment> week = appointments.findInRange(monday.atStartOfDay(), monday.plusDays(7).atStartOfDay());

        List<DayCount> weekly = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate day = monday.plusDays(i);
            long n = week.stream().filter(a -> a.getStartAt().toLocalDate().equals(day)).count();
            weekly.add(new DayCount(DAYS[i], n));
        }
        long todayCount = week.stream().filter(a -> a.getStartAt().toLocalDate().equals(today)).count();

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (AppointmentStatus s : AppointmentStatus.values()) byStatus.put(s.name(), 0L);
        for (Object[] row : appointments.countByStatus()) byStatus.put(((AppointmentStatus) row[0]).name(), (Long) row[1]);

        var upcoming = appointments.findUpcoming(LocalDateTime.now(), PageRequest.of(0, 5)).stream()
                .map(EntityMapper::toResponse).toList();

        return new DashboardStats(patients.countByArchivedFalse(), doctors.countByActiveTrue(), todayCount,
                week.size(), audit.countAiTasks(), weekly, byStatus, upcoming);
    }
}
