package tz.mhbbank.wallet.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record SubmitTopUpRequest(
    @NotNull @DecimalMin("1") BigDecimal amount,
    @Size(max = 500) String referenceNote
) {}
