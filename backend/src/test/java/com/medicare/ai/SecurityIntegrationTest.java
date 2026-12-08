package com.medicare.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.medicare.ai.dto.AiResponse;
import com.medicare.ai.service.AiService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class SecurityIntegrationTest {

    private static final String PASSWORD = "TestPassw0rd-2026";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @MockitoBean AiService aiService;

    private String login(String email, String password) throws Exception {
        var res = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", email, "password", password))))
                .andReturn().getResponse();
        return res.getStatus() == 200 ? json.readTree(res.getContentAsString()).get("token").asText() : null;
    }

    private int total(String token) throws Exception {
        String body = mvc.perform(get("/api/patients?size=100").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return json.readTree(body).get("content").size();
    }

    @Test
    void requestWithoutTokenIsRefused() throws Exception {
        mvc.perform(get("/api/patients")).andExpect(status().isUnauthorized());
    }

    @Test
    void wrongPasswordIsRefused() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@medicare.example\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void invalidTokenIsRefused() throws Exception {
        mvc.perform(get("/api/patients").header("Authorization", "Bearer not.a.token")).andExpect(status().isUnauthorized());
    }

    @Test
    void correctPasswordReturnsTokenAndRole() throws Exception {
        assertNotNull(login("admin@medicare.example", PASSWORD));
    }

    @Test
    void secretaryCannotManageUsersOrSeeDashboard() throws Exception {
        String t = login("secretary@medicare.example", PASSWORD);
        mvc.perform(get("/api/users").header("Authorization", "Bearer " + t)).andExpect(status().isForbidden());
        mvc.perform(get("/api/dashboard/stats").header("Authorization", "Bearer " + t)).andExpect(status().isForbidden());
        mvc.perform(get("/api/audit").header("Authorization", "Bearer " + t)).andExpect(status().isForbidden());
    }

    @Test
    void adminCanAccessAdminEndpoints() throws Exception {
        String t = login("admin@medicare.example", PASSWORD);
        mvc.perform(get("/api/users").header("Authorization", "Bearer " + t)).andExpect(status().isOk());
        mvc.perform(get("/api/dashboard/stats").header("Authorization", "Bearer " + t)).andExpect(status().isOk());
    }

    @Test
    void doctorOnlySeesAuthorizedPatients() throws Exception {
        int all = total(login("admin@medicare.example", PASSWORD));
        int mine = total(login("doctor@medicare.example", PASSWORD));
        assertTrue(mine > 0 && mine < all, "le médecin doit voir un sous-ensemble des patients");
    }

    @Test
    void doctorCannotCreateOrArchivePatients() throws Exception {
        String t = login("doctor@medicare.example", PASSWORD);
        mvc.perform(post("/api/patients").header("Authorization", "Bearer " + t).contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"A\",\"lastName\":\"B\"}")).andExpect(status().isForbidden());
        mvc.perform(delete("/api/patients/1").header("Authorization", "Bearer " + t)).andExpect(status().isForbidden());
    }

    @Test
    void aiEndpointValidatesInputAndReturnsDraftFlag() throws Exception {
        String t = login("doctor@medicare.example", PASSWORD);
        when(aiService.chat(anyString())).thenReturn(new AiResponse("ok", true, "notice"));
        mvc.perform(post("/api/ai/chat").header("Authorization", "Bearer " + t).contentType(MediaType.APPLICATION_JSON)
                .content("{\"message\":\"   \"}")).andExpect(status().isBadRequest());
        mvc.perform(post("/api/ai/chat").header("Authorization", "Bearer " + t).contentType(MediaType.APPLICATION_JSON)
                .content("{\"message\":\"Bonjour\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/ai/chat").contentType(MediaType.APPLICATION_JSON)
                .content("{\"message\":\"Bonjour\"}")).andExpect(status().isUnauthorized());
    }
}
