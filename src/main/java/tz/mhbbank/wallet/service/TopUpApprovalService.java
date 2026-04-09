package tz.mhbbank.wallet.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tz.mhbbank.wallet.domain.TopUpApproval;
import tz.mhbbank.wallet.domain.Wallet;
import tz.mhbbank.wallet.dto.request.RejectTopUpRequest;
import tz.mhbbank.wallet.dto.request.SubmitTopUpRequest;
import tz.mhbbank.wallet.dto.request.TopUpRequest;
import tz.mhbbank.wallet.dto.response.TopUpApprovalResponse;
import tz.mhbbank.wallet.dto.response.TransactionResponse;
import tz.mhbbank.wallet.exception.ConflictException;
import tz.mhbbank.wallet.exception.NotFoundException;
import tz.mhbbank.wallet.repository.TopUpApprovalRepository;

import java.time.Instant;
import java.util.UUID;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class TopUpApprovalService {

    private final TopUpApprovalRepository approvalRepo;
    private final WalletService walletService;

    public TopUpApprovalResponse submit(UUID userId, SubmitTopUpRequest req) {
        Wallet wallet = walletService.getWalletEntityByUserId(userId);

        TopUpApproval approval = TopUpApproval.builder()
            .wallet(wallet)
            .amount(req.amount())
            .referenceNote(req.referenceNote())
            .status(TopUpApproval.Status.PENDING)
            .build();

        approvalRepo.save(approval);
        log.info("TopUpRequest submitted: userId={} walletId={} amount={}", userId, wallet.getId(), req.amount());
        return toResponse(approval);
    }

    public TransactionResponse approve(UUID requestId, UUID adminId) {
        TopUpApproval approval = approvalRepo.findById(requestId)
            .orElseThrow(() -> new NotFoundException("Top-up request not found"));

        if (approval.getStatus() != TopUpApproval.Status.PENDING) {
            throw new ConflictException("Request is already " + approval.getStatus());
        }

        String idempotencyKey = "topup-approval:" + requestId;
        TransactionResponse txn = walletService.topUp(
            approval.getWallet().getId(),
            new TopUpRequest(approval.getAmount()),
            idempotencyKey
        );

        approval.setStatus(TopUpApproval.Status.APPROVED);
        approval.setResolvedBy(adminId);
        approval.setResolvedAt(Instant.now());
        approvalRepo.save(approval);

        log.info("TopUpRequest approved: requestId={} adminId={}", requestId, adminId);
        return txn;
    }

    public void reject(UUID requestId, UUID adminId, RejectTopUpRequest req) {
        TopUpApproval approval = approvalRepo.findById(requestId)
            .orElseThrow(() -> new NotFoundException("Top-up request not found"));

        if (approval.getStatus() != TopUpApproval.Status.PENDING) {
            throw new ConflictException("Request is already " + approval.getStatus());
        }

        approval.setStatus(TopUpApproval.Status.REJECTED);
        approval.setRejectionReason(req.reason());
        approval.setResolvedBy(adminId);
        approval.setResolvedAt(Instant.now());
        approvalRepo.save(approval);

        log.info("TopUpRequest rejected: requestId={} adminId={} reason={}", requestId, adminId, req.reason());
    }

    @Transactional(readOnly = true)
    public Page<TopUpApprovalResponse> listPending(Pageable pageable) {
        return approvalRepo.findByStatus(TopUpApproval.Status.PENDING, pageable).map(this::toResponse);
    }

    private TopUpApprovalResponse toResponse(TopUpApproval a) {
        return new TopUpApprovalResponse(
            a.getId(),
            a.getWallet().getId(),
            a.getAmount(),
            a.getReferenceNote(),
            a.getStatus().name(),
            a.getRejectionReason(),
            a.getResolvedBy(),
            a.getCreatedAt(),
            a.getResolvedAt()
        );
    }
}
