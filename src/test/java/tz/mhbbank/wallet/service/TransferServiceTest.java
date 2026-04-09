package tz.mhbbank.wallet.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import tz.mhbbank.wallet.config.WalletProperties;
import tz.mhbbank.wallet.domain.Transaction;
import tz.mhbbank.wallet.domain.User;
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
import java.util.Optional;
import java.util.UUID;
import java.util.function.Supplier;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransferServiceTest {

    @Mock WalletRepository walletRepo;
    @Mock TransactionRepository txnRepo;
    @Mock IdempotencyService idempotency;
    @Spy  TransferIdGenerator idGen = new TransferIdGenerator();
    @InjectMocks TransferService service;

    private UUID senderUserId;
    private UUID senderWalletId;
    private UUID receiverWalletId;

    @BeforeEach
    void setup() {
        // Wire WalletProperties via field injection
        WalletProperties props = new WalletProperties();
        props.setTransferMinAmount(new BigDecimal("1000"));
        props.setTransferMaxAmount(new BigDecimal("5000000"));
        props.setTransferDailyLimit(new BigDecimal("10000000"));
        org.springframework.test.util.ReflectionTestUtils.setField(service, "props", props);

        senderUserId = UUID.randomUUID();
        senderWalletId = UUID.randomUUID();
        receiverWalletId = UUID.randomUUID();
        // Ensure consistent ordering: sender < receiver for predictable lock order
        if (senderWalletId.compareTo(receiverWalletId) > 0) {
            UUID tmp = senderWalletId;
            senderWalletId = receiverWalletId;
            receiverWalletId = tmp;
        }
    }

    private Wallet buildWallet(UUID walletId, UUID userId, BigDecimal balance) {
        User user = User.builder().id(userId).fullName("Test").email("t@t.com")
                .phone("+255700000000").passwordHash("hash").build();
        return Wallet.builder().id(walletId).user(user).balance(balance).currency("TZS").build();
    }

    @Test
    void transfer_happyPath_returnsCompletedResponse() {
        Wallet sender = buildWallet(senderWalletId, senderUserId, new BigDecimal("100000"));
        Wallet receiver = buildWallet(receiverWalletId, UUID.randomUUID(), BigDecimal.ZERO);

        when(walletRepo.findByUserId(senderUserId)).thenReturn(Optional.of(sender));
        when(walletRepo.findByIdForUpdate(senderWalletId)).thenReturn(Optional.of(sender));
        when(walletRepo.findByIdForUpdate(receiverWalletId)).thenReturn(Optional.of(receiver));
        when(txnRepo.sumTodayDebits(senderWalletId)).thenReturn(BigDecimal.ZERO);
        when(idempotency.executeIfAbsent(any(), any())).thenAnswer(inv ->
                ((Supplier<?>) inv.getArgument(1)).get());

        TransferRequest req = new TransferRequest(
                receiverWalletId, new BigDecimal("50000"), "TZS", "Test transfer");

        TransferResponse res = service.transfer(senderUserId, req, UUID.randomUUID().toString());

        assertThat(res.status()).isEqualTo("COMPLETED");
        assertThat(res.referenceId()).hasSize(10);
        assertThat(res.referenceId()).matches("[A-Z0-9]{10}");
        assertThat(res.amount()).isEqualByComparingTo(new BigDecimal("50000"));
        assertThat(res.currency()).isEqualTo("TZS");
        verify(txnRepo, times(2)).save(any(Transaction.class));  // DEBIT + CREDIT
    }

    @Test
    void transfer_insufficientBalance_throws() {
        Wallet sender = buildWallet(senderWalletId, senderUserId, new BigDecimal("500"));
        Wallet receiver = buildWallet(receiverWalletId, UUID.randomUUID(), BigDecimal.ZERO);

        when(walletRepo.findByUserId(senderUserId)).thenReturn(Optional.of(sender));
        when(walletRepo.findByIdForUpdate(senderWalletId)).thenReturn(Optional.of(sender));
        when(walletRepo.findByIdForUpdate(receiverWalletId)).thenReturn(Optional.of(receiver));
        when(idempotency.executeIfAbsent(any(), any())).thenAnswer(inv ->
                ((Supplier<?>) inv.getArgument(1)).get());

        TransferRequest req = new TransferRequest(
                receiverWalletId, new BigDecimal("10000"), "TZS", "");

        assertThatThrownBy(() ->
                service.transfer(senderUserId, req, UUID.randomUUID().toString())
        ).isInstanceOf(InsufficientBalanceException.class);
    }

    @Test
    void transfer_belowMinimum_throws() {
        when(idempotency.executeIfAbsent(any(), any())).thenAnswer(inv ->
                ((Supplier<?>) inv.getArgument(1)).get());

        TransferRequest req = new TransferRequest(
                receiverWalletId, new BigDecimal("500"), "TZS", "");

        assertThatThrownBy(() ->
                service.transfer(senderUserId, req, UUID.randomUUID().toString())
        ).isInstanceOf(WalletValidationException.class)
         .hasMessageContaining("minimum");
    }

    @Test
    void transfer_aboveMaximum_throws() {
        when(idempotency.executeIfAbsent(any(), any())).thenAnswer(inv ->
                ((Supplier<?>) inv.getArgument(1)).get());

        TransferRequest req = new TransferRequest(
                receiverWalletId, new BigDecimal("6000000"), "TZS", "");

        assertThatThrownBy(() ->
                service.transfer(senderUserId, req, UUID.randomUUID().toString())
        ).isInstanceOf(WalletValidationException.class)
         .hasMessageContaining("maximum");
    }

    @Test
    void transfer_dailyLimitExceeded_throws() {
        Wallet sender = buildWallet(senderWalletId, senderUserId, new BigDecimal("100000000"));
        Wallet receiver = buildWallet(receiverWalletId, UUID.randomUUID(), BigDecimal.ZERO);

        when(walletRepo.findByUserId(senderUserId)).thenReturn(Optional.of(sender));
        when(walletRepo.findByIdForUpdate(senderWalletId)).thenReturn(Optional.of(sender));
        when(walletRepo.findByIdForUpdate(receiverWalletId)).thenReturn(Optional.of(receiver));
        when(txnRepo.sumTodayDebits(senderWalletId)).thenReturn(new BigDecimal("9500000"));
        when(idempotency.executeIfAbsent(any(), any())).thenAnswer(inv ->
                ((Supplier<?>) inv.getArgument(1)).get());

        TransferRequest req = new TransferRequest(
                receiverWalletId, new BigDecimal("1000000"), "TZS", "");

        assertThatThrownBy(() ->
                service.transfer(senderUserId, req, UUID.randomUUID().toString())
        ).isInstanceOf(WalletValidationException.class)
         .hasMessageContaining("Daily transfer limit");
    }

    @Test
    void transfer_senderNotFound_throws() {
        when(walletRepo.findByUserId(senderUserId)).thenReturn(Optional.empty());
        when(idempotency.executeIfAbsent(any(), any())).thenAnswer(inv ->
                ((Supplier<?>) inv.getArgument(1)).get());

        TransferRequest req = new TransferRequest(
                receiverWalletId, new BigDecimal("5000"), "TZS", "");

        assertThatThrownBy(() ->
                service.transfer(senderUserId, req, UUID.randomUUID().toString())
        ).isInstanceOf(NotFoundException.class);
    }

    @Test
    void transfer_toSelf_throws() {
        Wallet sender = buildWallet(senderWalletId, senderUserId, new BigDecimal("100000"));
        when(walletRepo.findByUserId(senderUserId)).thenReturn(Optional.of(sender));
        when(idempotency.executeIfAbsent(any(), any())).thenAnswer(inv ->
                ((Supplier<?>) inv.getArgument(1)).get());

        TransferRequest req = new TransferRequest(
                senderWalletId, new BigDecimal("5000"), "TZS", "");

        assertThatThrownBy(() ->
                service.transfer(senderUserId, req, UUID.randomUUID().toString())
        ).isInstanceOf(WalletValidationException.class)
         .hasMessageContaining("yourself");
    }

    @Test
    void transfer_deductsAndCreditsCorrectly() {
        Wallet sender = buildWallet(senderWalletId, senderUserId, new BigDecimal("100000"));
        Wallet receiver = buildWallet(receiverWalletId, UUID.randomUUID(), new BigDecimal("20000"));

        when(walletRepo.findByUserId(senderUserId)).thenReturn(Optional.of(sender));
        when(walletRepo.findByIdForUpdate(senderWalletId)).thenReturn(Optional.of(sender));
        when(walletRepo.findByIdForUpdate(receiverWalletId)).thenReturn(Optional.of(receiver));
        when(txnRepo.sumTodayDebits(senderWalletId)).thenReturn(BigDecimal.ZERO);
        when(idempotency.executeIfAbsent(any(), any())).thenAnswer(inv ->
                ((Supplier<?>) inv.getArgument(1)).get());

        TransferRequest req = new TransferRequest(
                receiverWalletId, new BigDecimal("30000"), "TZS", "Rent");

        service.transfer(senderUserId, req, UUID.randomUUID().toString());

        assertThat(sender.getBalance()).isEqualByComparingTo(new BigDecimal("70000"));
        assertThat(receiver.getBalance()).isEqualByComparingTo(new BigDecimal("50000"));
        verify(walletRepo, times(2)).save(any(Wallet.class));
    }
}
