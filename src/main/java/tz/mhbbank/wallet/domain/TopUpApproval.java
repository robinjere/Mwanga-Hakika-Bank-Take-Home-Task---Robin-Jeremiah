package tz.mhbbank.wallet.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "top_up_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TopUpApproval {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "wallet_id", nullable = false)
    private Wallet wallet;

    @Column(nullable = false, precision = 18, scale = 4)
    private BigDecimal amount;

    @Column(length = 500)
    private String referenceNote;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    @Builder.Default
    private Status status = Status.PENDING;

    @Column(length = 500)
    private String rejectionReason;

    @Column(name = "resolved_by")
    private UUID resolvedBy;

    @CreationTimestamp
    private Instant createdAt;

    private Instant resolvedAt;

    public enum Status { PENDING, APPROVED, REJECTED }
}
