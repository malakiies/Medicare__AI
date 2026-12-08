package com.medicare.ai.security;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private static final String SECRET = "dGVzdC1zZWNyZXQtdGVzdC1zZWNyZXQtdGVzdC1zZWNyZXQtMTIzNDU2Nzg5MA==";

    private JwtService service(long expiration) {
        JwtService s = new JwtService();
        ReflectionTestUtils.setField(s, "secret", SECRET);
        ReflectionTestUtils.setField(s, "expiration", expiration);
        return s;
    }

    @Test
    void generatedTokenCarriesSubject() {
        JwtService s = service(60_000);
        assertEquals("a@b.example", s.extractUsername(s.generateToken("a@b.example")));
    }

    @Test
    void expiredTokenIsRejected() {
        JwtService s = service(-1_000);
        String token = s.generateToken("a@b.example");
        assertThrows(JwtException.class, () -> s.extractUsername(token));
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService s = service(60_000);
        String token = s.generateToken("a@b.example");
        String tampered = token.substring(0, token.length() - 2) + (token.endsWith("A") ? "B" : "A") + "x";
        assertThrows(JwtException.class, () -> s.extractUsername(tampered));
    }

    @Test
    void shortSecretIsRefused() {
        JwtService s = new JwtService();
        ReflectionTestUtils.setField(s, "secret", "c2hvcnQ=");
        assertThrows(IllegalStateException.class, s::validateSecret);
    }
}
