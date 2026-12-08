package com.medicare.ai.entity;

import com.medicare.ai.enums.*;
import jakarta.persistence.*;
import lombok.*;
import java.time.*;

@Entity
@Table(name = "patients")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Patient {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    private LocalDate birthDate;
    private String phone;
    private String email;

    /** Médecin référent : détermine, avec les rendez-vous, quels médecins ont accès au dossier. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "primary_doctor_id")
    private Doctor primaryDoctor;

    @Builder.Default
    private boolean archived = false;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
