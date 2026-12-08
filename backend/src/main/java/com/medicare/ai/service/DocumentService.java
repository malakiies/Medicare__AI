package com.medicare.ai.service;

import com.medicare.ai.dto.DocumentResponse;
import com.medicare.ai.entity.Document;
import com.medicare.ai.exception.BadRequestException;
import com.medicare.ai.exception.NotFoundException;
import com.medicare.ai.mapper.EntityMapper;
import com.medicare.ai.repository.DocumentRepository;
import com.medicare.ai.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class DocumentService {

    private static final long MAX_BYTES = 200_000;

    private final DocumentRepository repo;
    private final CurrentUser currentUser;
    private final AuditService audit;

    public DocumentService(DocumentRepository repo, CurrentUser currentUser, AuditService audit) {
        this.repo = repo;
        this.currentUser = currentUser;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<DocumentResponse> list() {
        return repo.findAllByOrderByCreatedAtDesc().stream().map(d -> EntityMapper.toResponse(d, false)).toList();
    }

    @Transactional(readOnly = true)
    public DocumentResponse get(Long id) {
        return EntityMapper.toResponse(find(id), true);
    }

    @Transactional(readOnly = true)
    public Document find(Long id) {
        return repo.findById(id).orElseThrow(() -> new NotFoundException("Document introuvable"));
    }

    /** Import de documents administratifs fictifs au format texte (.txt / .md). */
    public DocumentResponse upload(MultipartFile file, String title) {
        if (file == null || file.isEmpty()) throw new BadRequestException("Fichier manquant");
        String name = file.getOriginalFilename() == null ? "document.txt" : file.getOriginalFilename();
        String lower = name.toLowerCase(Locale.ROOT);
        if (!(lower.endsWith(".txt") || lower.endsWith(".md"))) {
            throw new BadRequestException("Seuls les fichiers .txt et .md sont acceptés");
        }
        if (file.getSize() > MAX_BYTES) throw new BadRequestException("Fichier trop volumineux (200 Ko maximum)");
        String content;
        try {
            content = new String(file.getBytes(), StandardCharsets.UTF_8).replace("\u0000", "");
        } catch (IOException e) {
            throw new BadRequestException("Lecture du fichier impossible");
        }
        String cleanTitle = (title == null || title.isBlank()) ? name : title.trim();
        Document d = repo.save(Document.builder()
                .title(cleanTitle.substring(0, Math.min(cleanTitle.length(), 200)))
                .fileName(name.substring(0, Math.min(name.length(), 200)))
                .content(content).sizeBytes(file.getSize()).uploadedBy(currentUser.email()).build());
        audit.log("DOCUMENT_UPLOAD", "Document", d.getId(), null);
        return EntityMapper.toResponse(d, false);
    }
}
