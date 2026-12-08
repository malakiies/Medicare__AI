package com.medicare.ai.controller;

import com.medicare.ai.dto.*;
import com.medicare.ai.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserService service;

    public UserController(UserService service) { this.service = service; }

    @GetMapping
    public List<UserResponse> list() { return service.list(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse create(@Valid @RequestBody UserRequest request) { return service.create(request); }

    @PatchMapping("/{id}/enable")
    public UserResponse enable(@PathVariable Long id) { return service.setActive(id, true); }

    @PatchMapping("/{id}/disable")
    public UserResponse disable(@PathVariable Long id) { return service.setActive(id, false); }
}
