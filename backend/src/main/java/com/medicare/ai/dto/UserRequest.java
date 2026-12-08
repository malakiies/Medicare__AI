package com.medicare.ai.dto;

import com.medicare.ai.enums.Role;
import jakarta.validation.constraints.*;

public record UserRequest(@NotBlank @Email @Size(max = 254) String email,
                          @NotBlank @Size(max = 120) String fullName,
                          @NotBlank @Size(min = 10, max = 100) String password,
                          @NotNull Role role) {}
