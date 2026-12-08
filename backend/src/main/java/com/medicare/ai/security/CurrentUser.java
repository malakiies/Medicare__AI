package com.medicare.ai.security;

import com.medicare.ai.entity.Doctor;
import com.medicare.ai.entity.User;
import com.medicare.ai.enums.Role;
import com.medicare.ai.repository.DoctorRepository;
import com.medicare.ai.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/** Accès à l'utilisateur authentifié pour les contrôles d'accès au niveau objet. */
@Component
public class CurrentUser {

    private final UserRepository users;
    private final DoctorRepository doctors;

    public CurrentUser(UserRepository users, DoctorRepository doctors) {
        this.users = users;
        this.doctors = doctors;
    }

    public String email() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        return a == null ? "system" : a.getName();
    }

    public User user() {
        return users.findByEmailIgnoreCase(email()).orElseThrow(() -> new AccessDeniedException("Utilisateur inconnu"));
    }

    public boolean hasRole(Role role) {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        return a != null && a.getAuthorities().stream().anyMatch(g -> g.getAuthority().equals("ROLE_" + role.name()));
    }

    /** Identifiant du médecin lié au compte connecté, ou -1 s'il n'y en a pas. */
    public Long doctorId() {
        return doctors.findByUserId(user().getId()).map(Doctor::getId).orElse(-1L);
    }
}
