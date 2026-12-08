package com.medicare.ai.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;

/** Limitation de débit en mémoire (fenêtre glissante d'une minute) : login par IP, IA par utilisateur. */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000;
    private final Map<String, Deque<Long>> hits = new HashMap<>();
    private final int loginLimit;
    private final int aiLimit;

    public RateLimitFilter(@Value("${app.rate-limit.login-per-minute}") int loginLimit,
                           @Value("${app.rate-limit.ai-per-minute}") int aiLimit) {
        this.loginLimit = loginLimit;
        this.aiLimit = aiLimit;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String path = req.getRequestURI();
        String key = null;
        int limit = 0;
        if (path.equals("/api/auth/login")) {
            key = "login:" + req.getRemoteAddr();
            limit = loginLimit;
        } else if (path.startsWith("/api/ai/")) {
            Authentication a = SecurityContextHolder.getContext().getAuthentication();
            key = "ai:" + (a != null ? a.getName() : req.getRemoteAddr());
            limit = aiLimit;
        }
        if (key != null && !allow(key, limit)) {
            res.setStatus(429);
            res.setContentType("application/json");
            res.getWriter().write("{\"status\":429,\"message\":\"Trop de requêtes, réessayez dans une minute\"}");
            return;
        }
        chain.doFilter(req, res);
    }

    private synchronized boolean allow(String key, int limit) {
        long now = System.currentTimeMillis();
        if (hits.size() > 10_000) {
            hits.values().removeIf(q -> q.isEmpty() || now - q.peekLast() > WINDOW_MS);
        }
        Deque<Long> q = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
        while (!q.isEmpty() && now - q.peekFirst() > WINDOW_MS) q.pollFirst();
        if (q.size() >= limit) return false;
        q.addLast(now);
        return true;
    }
}
