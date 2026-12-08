package com.medicare.ai.service;

import com.medicare.ai.dto.UserRequest;
import com.medicare.ai.dto.UserResponse;
import com.medicare.ai.entity.User;
import com.medicare.ai.exception.BadRequestException;
import com.medicare.ai.exception.ConflictException;
import com.medicare.ai.exception.NotFoundException;
import com.medicare.ai.mapper.EntityMapper;
import com.medicare.ai.repository.UserRepository;
import com.medicare.ai.security.CurrentUser;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class UserService {

    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final AuditService audit;
    private final CurrentUser currentUser;

    public UserService(UserRepository repo, PasswordEncoder encoder, AuditService audit, CurrentUser currentUser) {
        this.repo = repo;
        this.encoder = encoder;
        this.audit = audit;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> list() {
        return repo.findAll().stream().map(EntityMapper::toResponse).toList();
    }

    public UserResponse create(UserRequest req) {
        String email = req.email().trim().toLowerCase();
        if (repo.existsByEmailIgnoreCase(email)) throw new ConflictException("Cet email est déjà utilisé");
        User u = repo.save(User.builder().email(email).fullName(req.fullName().trim())
                .passwordHash(encoder.encode(req.password())).role(req.role()).build());
        audit.log("USER_CREATE", "User", u.getId(), "role=" + u.getRole());
        return EntityMapper.toResponse(u);
    }

    public UserResponse setActive(Long id, boolean active) {
        User u = repo.findById(id).orElseThrow(() -> new NotFoundException("Utilisateur introuvable"));
        if (u.getId().equals(currentUser.user().getId()) && !active) {
            throw new BadRequestException("Vous ne pouvez pas désactiver votre propre compte");
        }
        u.setActive(active);
        audit.log(active ? "USER_ENABLE" : "USER_DISABLE", "User", id, null);
        return EntityMapper.toResponse(u);
    }
}
