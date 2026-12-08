package com.medicare.ai.entity;

import com.medicare.ai.enums.*;
import jakarta.persistence.*;
import lombok.*;
import java.time.*;

@Entity
@Table(name = "documents")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Document {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false, columnDefinition = "text")
    private String content;

    private long sizeBytes;
    private String uploadedBy;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
