package tz.mhbbank.wallet.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tz.mhbbank.wallet.domain.TopUpApproval;

import java.util.List;
import java.util.UUID;

@Repository
public interface TopUpApprovalRepository extends JpaRepository<TopUpApproval, UUID> {

    Page<TopUpApproval> findByStatus(TopUpApproval.Status status, Pageable pageable);

    List<TopUpApproval> findByWalletId(UUID walletId);
}
