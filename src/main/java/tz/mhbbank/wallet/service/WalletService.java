package tz.mhbbank.wallet.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tz.mhbbank.wallet.domain.Transaction;
import tz.mhbbank.wallet.domain.Wallet;
import tz.mhbbank.wallet.dto.request.TopUpRequest;
import tz.mhbbank.wallet.dto.response.TransactionResponse;
import tz.mhbbank.wallet.dto.response.WalletResponse;
import tz.mhbbank.wallet.exception.NotFoundException;
import tz.mhbbank.wallet.mapper.TransactionMapper;
import tz.mhbbank.wallet.mapper.WalletMapper;
import tz.mhbbank.wallet.repository.TransactionRepository;
import tz.mhbbank.wallet.repository.WalletRepository;
import tz.mhbbank.wallet.util.TransferIdGenerator;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class WalletService {

    private final WalletRepository walletRepo;
    private final TransactionRepository txnRepo;
    private final TransferIdGenerator idGen;

    @Transactional(readOnly = true)
    public WalletResponse getWalletByUserId(UUID userId) {
        Wallet wallet = walletRepo.findByUserId(userId)
            .orElseThrow(() -> new NotFoundException("Wallet not found for user"));
        return WalletMapper.INSTANCE.toResponse(wallet);
    }

    @Transactional(readOnly = true)
    public WalletResponse getWalletById(UUID id) {
        Wallet wallet = walletRepo.findById(id)
            .orElseThrow(() -> new NotFoundException("Wallet not found"));
        return WalletMapper.INSTANCE.toResponse(wallet);
    }

    @Transactional(readOnly = true)
    public Page<WalletResponse> listAll(Pageable pageable) {
        return walletRepo.findAll(pageable).map(WalletMapper.INSTANCE::toResponse);
    }

    public TransactionResponse topUp(UUID walletId, TopUpRequest req, String idempotencyKey) {
        // DB-backed idempotency: return cached result if key already processed
        Optional<Transaction> existing = txnRepo.findFirstByIdempotencyKey(idempotencyKey);
        if (existing.isPresent()) {
            log.debug("Idempotency hit on top-up: key={}", idempotencyKey);
            return TransactionMapper.INSTANCE.toResponse(existing.get());
        }

        Wallet wallet = walletRepo.findByIdForUpdate(walletId)
            .orElseThrow(() -> new NotFoundException("Wallet not found"));

        BigDecimal balanceBefore = wallet.getBalance();
        wallet.setBalance(balanceBefore.add(req.amount()));
        walletRepo.save(wallet);

        Transaction txn = Transaction.builder()
            .id(idGen.generate())
            .wallet(wallet)
            .type(Transaction.Type.CREDIT)
            .amount(req.amount())
            .balanceBefore(balanceBefore)
            .balanceAfter(wallet.getBalance())
            .idempotencyKey(idempotencyKey)
            .status(Transaction.Status.COMPLETED)
            .description("Admin top-up")
            .build();
        txnRepo.save(txn);

        log.info("Top-up completed: walletId={} amount={} txnId={}", walletId, req.amount(), txn.getId());
        return TransactionMapper.INSTANCE.toResponse(txn);
    }

    public Wallet getWalletEntityByUserId(UUID userId) {
        return walletRepo.findByUserId(userId)
            .orElseThrow(() -> new NotFoundException("Wallet not found for user"));
    }
}
