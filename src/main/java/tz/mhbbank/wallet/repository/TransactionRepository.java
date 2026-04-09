package tz.mhbbank.wallet.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import tz.mhbbank.wallet.domain.Transaction;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, String> {

    Optional<Transaction> findFirstByIdempotencyKey(String idempotencyKey);

    @Query(value = """
        SELECT COALESCE(SUM(t.amount), 0)
        FROM transactions t
        WHERE t.wallet_id = :walletId
          AND t.type = 'DEBIT'
          AND t.status = 'COMPLETED'
          AND t.created_at::date = CURRENT_DATE
        """, nativeQuery = true)
    BigDecimal sumTodayDebits(@Param("walletId") UUID walletId);

    Page<Transaction> findByWalletIdOrderByCreatedAtDesc(UUID walletId, Pageable pageable);
}
