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

    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.wallet.id = :walletId
          AND t.type = tz.mhbbank.wallet.domain.Transaction.Type.DEBIT
          AND t.status = tz.mhbbank.wallet.domain.Transaction.Status.COMPLETED
          AND CAST(t.createdAt AS date) = CURRENT_DATE
        """)
    BigDecimal sumTodayDebits(@Param("walletId") UUID walletId);

    Page<Transaction> findByWalletIdOrderByCreatedAtDesc(UUID walletId, Pageable pageable);
}
