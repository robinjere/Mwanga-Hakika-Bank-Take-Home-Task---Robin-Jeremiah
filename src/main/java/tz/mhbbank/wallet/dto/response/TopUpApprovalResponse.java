package tz.mhbbank.wallet.dto.response;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record TopUpApprovalResponse(
    UUID id,
    UUID walletId,
    BigDecimal amount,
    String referenceNote,
    String status,
    String rejectionReason,
    UUID resolvedBy,
    Instant createdAt,
    Instant resolvedAt
) {}
