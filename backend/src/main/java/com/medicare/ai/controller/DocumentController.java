package com.medicare.ai.controller;

import com.medicare.ai.dto.*;
import com.medicare.ai.service.AiService;
import com.medicare.ai.service.DocumentService;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService service;
    private final AiService ai;

    public DocumentController(DocumentService service, AiService ai) {
        this.service = service;
        this.ai = ai;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','SECRETARY')")
    public List<DocumentResponse> list() { return service.list(); }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','SECRETARY')")
    public DocumentResponse get(@PathVariable Long id) { return service.get(id); }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN','SECRETARY')")
    public DocumentResponse upload(@RequestPart("file") MultipartFile file,
                                   @RequestParam(required = false) String title) {
        return service.upload(file, title);
    }

    @PostMapping("/{id}/summarize")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','SECRETARY')")
    public AiResponse summarize(@PathVariable Long id) {
        return ai.summarize(service.find(id).getContent());
    }
}
