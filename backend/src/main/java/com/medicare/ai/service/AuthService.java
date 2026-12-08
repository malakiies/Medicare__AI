package com.medicare.ai.service;

import com.medicare.ai.dto.LoginRequest;
import com.medicare.ai.dto.LoginResponse;
import com.medicare.ai.dto.UserResponse;
import com.medicare.ai.entity.User;
import com.medicare.ai.exception.UnauthorizedException;
import com.medicare.ai.mapper.EntityMapper;
import com.medicare.ai.repository.UserRepository;
import com.medicare.ai.security.CurrentUser;
import com.medicare.ai.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {

    // Hash factice pour garder un temps de réponse constant si l'email n'existe pas.
    private static final String DUMMY_HASH = "$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5BUZyoH0e1fXx3a4tYdQmN3mCtT9u";

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final AuditService audit;
    private final CurrentUser currentUser;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt, AuditService audit, CurrentUser currentUser) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
        this.audit = audit;
        this.currentUser = currentUser;
    }

    public LoginResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        User user = users.findByEmailIgnoreCase(email).orElse(null);
        boolean ok = encoder.matches(req.password(), user != null ? user.getPasswordHash() : DUMMY_HASH);
        if (user == null || !ok || !user.isActive()) {
            audit.logAs(email, "LOGIN_FAILED", "User", null, null);
            throw new UnauthorizedException("Identifiants invalides");
        }
        audit.logAs(user.getEmail(), "LOGIN", "User", user.getId(), null);
        return new LoginResponse(jwt.generateToken(user.getEmail()), user.getRole().name(), user.getEmail(),
                user.getFullName(), jwt.getExpiration());
    }

    @Transactional(readOnly = true)
    public UserResponse me() {
        return EntityMapper.toResponse(currentUser.user());
    }
}
