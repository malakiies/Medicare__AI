package com.medicare.ai.service;

import com.medicare.ai.dto.AuditLogResponse;
import com.medicare.ai.dto.PageResponse;
import com.medicare.ai.entity.AuditLog;
import com.medicare.ai.mapper.EntityMapper;
import com.medicare.ai.repository.AuditLogRepository;
import com.medicare.ai.security.CurrentUser;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuditService {

    private final AuditLogRepository repo;
    private final CurrentUser currentUser;

    public AuditService(AuditLogRepository repo, CurrentUser currentUser) {
        this.repo = repo;
        this.currentUser = currentUser;
    }

    public void log(String action, String entityType, Long entityId, String details) {
        logAs(currentUser.email(), action, entityType, entityId, details);
    }

    public void logAs(String email, String action, String entityType, Long entityId, String details) {
        String safe = details == null ? null : details.substring(0, Math.min(details.length(), 500));
        repo.save(AuditLog.builder().userEmail(email == null ? "anonymous" : email)
                .action(action).entityType(entityType).entityId(entityId).details(safe).build());
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogResponse> list(int page, int size) {
        var pg = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(Sort.Direction.DESC, "createdAt", "id"));
        return PageResponse.of(repo.findAll(pg), EntityMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public long countAiTasks() {
        return repo.countByActionStartingWith("AI_");
    }
}
