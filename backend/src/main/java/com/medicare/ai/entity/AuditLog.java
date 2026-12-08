package com.medicare.ai.entity;

import com.medicare.ai.enums.*;
import jakarta.persistence.*;
import lombok.*;
import java.time.*;

@Entity
@Table(name = "audit_logs", indexes = @Index(name = "idx_audit_created", columnList = "createdAt"))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String userEmail;

    @Column(nullable = false)
    private String action;

    private String entityType;
    private Long entityId;

    @Column(length = 500)
    private String details;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
