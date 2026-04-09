package tz.mhbbank.wallet.dto.response;

import lombok.Builder;

import java.math.BigDecimal;
import java.time.Instant;

@Builder
public record TransferResponse(
    String referenceId,
    String debitTransactionId,
    String creditTransactionId,
    BigDecimal amount,
    String currency,
    String status,
    Instant createdAt
) {}
