package tz.mhbbank.wallet.dto.response;

import java.time.Instant;
import java.util.UUID;

public record UserResponse(
    UUID id,
    String fullName,
    String email,
    String phone,
    String role,
    boolean active,
    Instant createdAt
) {}
