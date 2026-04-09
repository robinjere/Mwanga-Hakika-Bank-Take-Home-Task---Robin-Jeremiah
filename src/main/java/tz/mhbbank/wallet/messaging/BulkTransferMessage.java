package tz.mhbbank.wallet.messaging;

import java.math.BigDecimal;
import java.util.UUID;

public record BulkTransferMessage(
    UUID senderUserId,
    UUID senderWalletId,
    UUID receiverWalletId,
    BigDecimal amount,
    String currency,
    String idempotencyKey
) {}
