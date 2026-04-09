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
import tz.mhbbank.wallet.dto.request.TransferRequest;
import tz.mhbbank.wallet.dto.response.TransactionResponse;
import tz.mhbbank.wallet.dto.response.TransferResponse;
import tz.mhbbank.wallet.mapper.TransactionMapper;
import tz.mhbbank.wallet.messaging.BulkTransferMessage;
import tz.mhbbank.wallet.messaging.BulkTransferProducer;
import tz.mhbbank.wallet.repository.TransactionRepository;
import tz.mhbbank.wallet.service.TransferService;
import tz.mhbbank.wallet.service.WalletService;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transfers")
@RequiredArgsConstructor
@Tag(name = "Transfers")
public class TransferController {

    private final TransferService transferService;
    private final BulkTransferProducer bulkTransferProducer;
    private final TransactionRepository txnRepo;
    private final WalletService walletService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    @Operation(summary = "Initiate a P2P transfer. Idempotency-Key header required.")
    public TransferResponse transfer(
        Authentication auth,
        @Valid @RequestBody TransferRequest req,
        @RequestHeader("Idempotency-Key") String idempotencyKey) {
        UUID senderUserId = UUID.fromString(auth.getName());
        return transferService.transfer(senderUserId, req, idempotencyKey);
    }

    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.ACCEPTED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Queue a bulk transfer via RabbitMQ (admin only).")
    public void bulkTransfer(
        Authentication auth,
        @Valid @RequestBody TransferRequest req,
        @RequestHeader("Idempotency-Key") String idempotencyKey) {
        UUID senderUserId = UUID.fromString(auth.getName());
        UUID senderWalletId = walletService.getWalletByUserId(senderUserId).id();

        BulkTransferMessage message = new BulkTransferMessage(
            senderUserId,
            senderWalletId,
            req.receiverWalletId(),
            req.amount(),
            req.currency() != null ? req.currency() : "TZS",
            idempotencyKey
        );
        bulkTransferProducer.send(message);
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    @Operation(summary = "Get paginated transaction history for the authenticated user")
    public Page<TransactionResponse> history(
        Authentication auth,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size) {
        UUID userId = UUID.fromString(auth.getName());
        UUID walletId = walletService.getWalletByUserId(userId).id();
        return txnRepo.findByWalletIdOrderByCreatedAtDesc(walletId, PageRequest.of(page, size))
            .map(TransactionMapper.INSTANCE::toResponse);
    }
}
