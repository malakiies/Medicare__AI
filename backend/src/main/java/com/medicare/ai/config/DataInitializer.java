package com.medicare.ai.config;

import com.medicare.ai.entity.*;
import com.medicare.ai.enums.AppointmentStatus;
import com.medicare.ai.enums.Role;
import com.medicare.ai.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

/** Données de démonstration 100 % fictives, créées uniquement si la base est vide. */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository users;
    private final DoctorRepository doctors;
    private final PatientRepository patients;
    private final AppointmentRepository appointments;
    private final PasswordEncoder encoder;
    private final String demoPassword;

    public DataInitializer(UserRepository users, DoctorRepository doctors, PatientRepository patients,
                           AppointmentRepository appointments, PasswordEncoder encoder,
                           @Value("${app.seed.demo-password:}") String demoPassword) {
        this.users = users;
        this.doctors = doctors;
        this.patients = patients;
        this.appointments = appointments;
        this.encoder = encoder;
        this.demoPassword = demoPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (users.count() > 0) return;

        String password = demoPassword;
        boolean generated = password == null || password.isBlank();
        if (generated) {
            byte[] b = new byte[12];
            new SecureRandom().nextBytes(b);
            password = Base64.getUrlEncoder().withoutPadding().encodeToString(b);
        }
        String hash = encoder.encode(password);

        users.save(User.builder().email("admin@medicare.example").fullName("Admin Demo").passwordHash(hash).role(Role.ADMIN).build());
        users.save(User.builder().email("secretary@medicare.example").fullName("Secretary Demo").passwordHash(hash).role(Role.SECRETARY).build());
        User docUser = users.save(User.builder().email("doctor@medicare.example").fullName("Dr. Martin").passwordHash(hash).role(Role.DOCTOR).build());

        List<Doctor> docs = new ArrayList<>();
        docs.add(doctors.save(Doctor.builder().firstName("Claire").lastName("Martin").specialty("General Medicine").email("c.martin@medicare.example").user(docUser).build()));
        docs.add(doctors.save(Doctor.builder().firstName("Paul").lastName("Bernard").specialty("Cardiology").email("p.bernard@medicare.example").build()));
        docs.add(doctors.save(Doctor.builder().firstName("Sofia").lastName("Dubois").specialty("Pediatrics").email("s.dubois@medicare.example").build()));
        docs.add(doctors.save(Doctor.builder().firstName("Karim").lastName("Lefevre").specialty("Dermatology").email("k.lefevre@medicare.example").build()));

        List<Patient> pats = new ArrayList<>();
        for (int i = 1; i <= 24; i++) {
            pats.add(patients.save(Patient.builder().firstName("Demo").lastName("Patient %02d".formatted(i))
                    .birthDate(LocalDate.of(1960 + i, (i % 12) + 1, (i % 27) + 1))
                    .phone("0600000%03d".formatted(i)).email("patient%02d@example.com".formatted(i))
                    .primaryDoctor(docs.get(i % docs.size())).build()));
        }

        LocalDate monday = LocalDate.now().with(DayOfWeek.MONDAY);
        LocalDate today = LocalDate.now();
        for (int i = 0; i < 56; i++) {
            int dayIdx = i % 7;
            if (dayIdx >= 5 && i % 2 == 0) continue; // week-ends plus calmes
            LocalDate day = monday.plusDays(dayIdx);
            Doctor doctor = docs.get((i / 7) % docs.size());
            LocalDateTime start = day.atTime(9 + 2 * (i / 28), 0);
            AppointmentStatus status = day.isBefore(today)
                    ? (i % 9 == 0 ? AppointmentStatus.CANCELLED : AppointmentStatus.COMPLETED)
                    : (i % 2 == 0 ? AppointmentStatus.CONFIRMED : AppointmentStatus.PENDING);
            appointments.save(Appointment.builder().patient(pats.get(i % pats.size())).doctor(doctor)
                    .startAt(start).endAt(start.plusMinutes(45)).status(status).reason("Administrative follow-up").build());
        }

        if (generated) {
            log.warn("Comptes de démonstration créés (admin@/doctor@/secretary@medicare.example). "
                    + "Mot de passe généré, affiché une seule fois : {}", password);
        } else {
            log.info("Comptes de démonstration créés avec le mot de passe défini par DEMO_PASSWORD.");
        }
    }
}
