package dev.laihieudev.bodyatlas.identity.web;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Body của POST /api/auth/register. Sai hình dạng → 400 ProblemDetail tự động (Bean Validation). */
public record RegisterRequest(
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(min = 10, max = 64) String password,
        @NotBlank @Size(max = 60) String displayName) {}
