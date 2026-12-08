package com.medicare.ai.repository;

import com.medicare.ai.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    long countByActionStartingWith(String prefix);
}
