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
import tz.mhbbank.wallet.dto.request.RejectTopUpRequest;
import tz.mhbbank.wallet.dto.request.SubmitTopUpRequest;
import tz.mhbbank.wallet.dto.response.TopUpApprovalResponse;
import tz.mhbbank.wallet.dto.response.TransactionResponse;
import tz.mhbbank.wallet.service.TopUpApprovalService;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/top-up-requests")
@RequiredArgsConstructor
@Tag(name = "Top-Up Requests")
public class TopUpRequestController {

    private final TopUpApprovalService topUpApprovalService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    @Operation(summary = "Submit a top-up request (user)")
    public TopUpApprovalResponse submit(
        Authentication auth,
        @Valid @RequestBody SubmitTopUpRequest req) {
        return topUpApprovalService.submit(UUID.fromString(auth.getName()), req);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List pending top-up requests (admin only)")
    public Page<TopUpApprovalResponse> listPending(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size) {
        return topUpApprovalService.listPending(PageRequest.of(page, size));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Approve a top-up request (admin only)")
    public TransactionResponse approve(
        Authentication auth,
        @PathVariable UUID id) {
        return topUpApprovalService.approve(id, UUID.fromString(auth.getName()));
    }

    @PostMapping("/{id}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Reject a top-up request (admin only)")
    public void reject(
        Authentication auth,
        @PathVariable UUID id,
        @Valid @RequestBody RejectTopUpRequest req) {
        topUpApprovalService.reject(id, UUID.fromString(auth.getName()), req);
    }
}
