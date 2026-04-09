package tz.mhbbank.wallet.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import tz.mhbbank.wallet.config.WalletProperties;
import tz.mhbbank.wallet.domain.Transaction;
import tz.mhbbank.wallet.domain.Wallet;
import tz.mhbbank.wallet.dto.request.TransferRequest;
import tz.mhbbank.wallet.dto.response.TransferResponse;
import tz.mhbbank.wallet.exception.InsufficientBalanceException;
import tz.mhbbank.wallet.exception.NotFoundException;
import tz.mhbbank.wallet.exception.WalletValidationException;
import tz.mhbbank.wallet.repository.TransactionRepository;
import tz.mhbbank.wallet.repository.WalletRepository;
import tz.mhbbank.wallet.util.TransferIdGenerator;

import java.math.BigDecimal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransferService {

    private final WalletRepository walletRepo;
    private final TransactionRepository txnRepo;
    private final IdempotencyService idempotency;
    private final TransferIdGenerator idGen;
    private final WalletProperties props;

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TransferResponse transfer(UUID senderUserId,
                                     TransferRequest req,
                                     String idempotencyKey) {
        return idempotency.executeIfAbsent(
            "transfer:" + senderUserId + ":" + idempotencyKey,
            () -> doTransfer(senderUserId, req)
        );
    }

    private TransferResponse doTransfer(UUID senderUserId, TransferRequest req) {
        BigDecimal amount = req.amount();

        // Validate amount limits
        if (amount.compareTo(props.getTransferMinAmount()) < 0) {
            throw new WalletValidationException(
                "Amount below minimum: " + props.getTransferMinAmount() + " TZS");
        }
        if (amount.compareTo(props.getTransferMaxAmount()) > 0) {
            throw new WalletValidationException(
                "Amount exceeds maximum: " + props.getTransferMaxAmount() + " TZS");
        }

        // Get sender wallet (non-locking read to determine wallet UUID for ordering)
        Wallet senderPreLock = walletRepo.findByUserId(senderUserId)
            .orElseThrow(() -> new NotFoundException("Sender wallet not found"));

        UUID senderWalletId = senderPreLock.getId();
        UUID receiverWalletId = req.receiverWalletId();

        if (senderWalletId.equals(receiverWalletId)) {
            throw new WalletValidationException("Cannot transfer to yourself");
        }

        // Lock both wallets in consistent UUID order to prevent deadlocks
        Wallet senderWallet;
        Wallet receiverWallet;

        if (senderWalletId.compareTo(receiverWalletId) < 0) {
            senderWallet = walletRepo.findByIdForUpdate(senderWalletId)
                .orElseThrow(() -> new NotFoundException("Sender wallet not found"));
            receiverWallet = walletRepo.findByIdForUpdate(receiverWalletId)
                .orElseThrow(() -> new NotFoundException("Receiver wallet not found"));
        } else {
            receiverWallet = walletRepo.findByIdForUpdate(receiverWalletId)
                .orElseThrow(() -> new NotFoundException("Receiver wallet not found"));
            senderWallet = walletRepo.findByIdForUpdate(senderWalletId)
                .orElseThrow(() -> new NotFoundException("Sender wallet not found"));
        }

        // Check sufficient balance
        if (senderWallet.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException("Insufficient balance");
        }

        // Check daily transfer limit
        BigDecimal todayVolume = txnRepo.sumTodayDebits(senderWallet.getId());
        if (todayVolume.add(amount).compareTo(props.getTransferDailyLimit()) > 0) {
            throw new WalletValidationException("Daily transfer limit reached");
        }

        // Shared reference ID for DEBIT + CREDIT pair
        String referenceId = idGen.generate();

        // Debit sender
        BigDecimal senderBefore = senderWallet.getBalance();
        senderWallet.setBalance(senderBefore.subtract(amount));
        walletRepo.save(senderWallet);

        Transaction debit = Transaction.builder()
            .id(idGen.generate())
            .wallet(senderWallet)
            .type(Transaction.Type.DEBIT)
            .amount(amount)
            .balanceBefore(senderBefore)
            .balanceAfter(senderWallet.getBalance())
            .referenceId(referenceId)
            .status(Transaction.Status.COMPLETED)
            .description(req.note())
            .build();
        txnRepo.save(debit);

        // Credit receiver
        BigDecimal receiverBefore = receiverWallet.getBalance();
        receiverWallet.setBalance(receiverBefore.add(amount));
        walletRepo.save(receiverWallet);

        Transaction credit = Transaction.builder()
            .id(idGen.generate())
            .wallet(receiverWallet)
            .type(Transaction.Type.CREDIT)
            .amount(amount)
            .balanceBefore(receiverBefore)
            .balanceAfter(receiverWallet.getBalance())
            .referenceId(referenceId)
            .status(Transaction.Status.COMPLETED)
            .description(req.note())
            .build();
        txnRepo.save(credit);

        log.info("Transfer completed: ref={} sender={} receiver={} amount={}",
            referenceId, senderUserId, receiverWalletId, amount);

        return TransferResponse.builder()
            .referenceId(referenceId)
            .debitTransactionId(debit.getId())
            .creditTransactionId(credit.getId())
            .amount(amount)
            .currency("TZS")
            .status("COMPLETED")
            .createdAt(debit.getCreatedAt())
            .build();
    }
}
