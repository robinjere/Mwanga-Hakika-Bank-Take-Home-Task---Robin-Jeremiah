package tz.mhbbank.wallet.dto.response;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record TransactionResponse(
    String id,
    UUID walletId,
    String type,
    BigDecimal amount,
    BigDecimal balanceBefore,
    BigDecimal balanceAfter,
    String referenceId,
    String idempotencyKey,
    String status,
    String description,
    Instant createdAt
) {}
