package tz.mhbbank.wallet.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record TransferRequest(
    @NotNull UUID receiverWalletId,
    @NotNull @DecimalMin("0.01") BigDecimal amount,
    @Size(max = 3) String currency,
    @Size(max = 255) String note
) {}
