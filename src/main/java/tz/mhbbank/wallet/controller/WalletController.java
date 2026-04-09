package tz.mhbbank.wallet.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import tz.mhbbank.wallet.dto.request.TopUpRequest;
import tz.mhbbank.wallet.dto.response.TransactionResponse;
import tz.mhbbank.wallet.dto.response.WalletResponse;
import tz.mhbbank.wallet.service.WalletService;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/wallets")
@RequiredArgsConstructor
@Tag(name = "Wallets")
public class WalletController {

    private final WalletService walletService;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    @Operation(summary = "Get authenticated user's wallet")
    public WalletResponse getMyWallet(Authentication auth) {
        return walletService.getWalletByUserId(UUID.fromString(auth.getName()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get wallet by ID (admin only)")
    public WalletResponse getWalletById(@PathVariable UUID id) {
        return walletService.getWalletById(id);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all wallets (admin only)")
    public Page<WalletResponse> listWallets(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size) {
        return walletService.listAll(PageRequest.of(page, size));
    }

    @PostMapping("/{id}/top-up")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Credit a wallet (admin only). Idempotency-Key header required.")
    public TransactionResponse topUp(
        @PathVariable UUID id,
        @Valid @RequestBody TopUpRequest req,
        @RequestHeader("Idempotency-Key") String idempotencyKey) {
        return walletService.topUp(id, req, idempotencyKey);
    }
}
