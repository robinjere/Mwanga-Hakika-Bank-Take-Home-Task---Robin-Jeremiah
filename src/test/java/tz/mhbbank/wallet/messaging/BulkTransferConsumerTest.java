package tz.mhbbank.wallet.messaging;

import com.rabbitmq.client.Channel;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tz.mhbbank.wallet.dto.request.TransferRequest;
import tz.mhbbank.wallet.dto.response.TransferResponse;
import tz.mhbbank.wallet.exception.InsufficientBalanceException;
import tz.mhbbank.wallet.service.TransferService;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BulkTransferConsumerTest {

    @Mock TransferService transferService;
    @Mock Channel channel;
    @InjectMocks BulkTransferConsumer consumer;

    private BulkTransferMessage buildMessage() {
        return new BulkTransferMessage(
                UUID.randomUUID(),
                UUID.randomUUID(),
                UUID.randomUUID(),
                new BigDecimal("50000"),
                "TZS",
                UUID.randomUUID().toString()
        );
    }

    @Test
    void consume_success_acksMessage() throws IOException {
        BulkTransferMessage msg = buildMessage();
        long deliveryTag = 42L;

        TransferResponse response = TransferResponse.builder()
                .referenceId("AB12CD34EF")
                .debitTransactionId("DEBIT00001")
                .creditTransactionId("CREDIT0001")
                .amount(new BigDecimal("50000"))
                .currency("TZS")
                .status("COMPLETED")
                .createdAt(Instant.now())
                .build();

        when(transferService.transfer(eq(msg.senderUserId()), any(TransferRequest.class), eq(msg.idempotencyKey())))
                .thenReturn(response);

        consumer.consume(msg, channel, deliveryTag);

        verify(channel).basicAck(deliveryTag, false);
        verify(channel, never()).basicNack(anyLong(), anyBoolean(), anyBoolean());
    }

    @Test
    void consume_transferFails_nacksToDeadLetterQueue() throws IOException {
        BulkTransferMessage msg = buildMessage();
        long deliveryTag = 99L;

        when(transferService.transfer(eq(msg.senderUserId()), any(TransferRequest.class), eq(msg.idempotencyKey())))
                .thenThrow(new InsufficientBalanceException("Insufficient balance"));

        consumer.consume(msg, channel, deliveryTag);

        verify(channel, never()).basicAck(anyLong(), anyBoolean());
        verify(channel).basicNack(deliveryTag, false, false);  // no requeue → DLQ
    }

    @Test
    void consume_nackIOException_doesNotThrow() throws IOException {
        BulkTransferMessage msg = buildMessage();
        long deliveryTag = 101L;

        when(transferService.transfer(eq(msg.senderUserId()), any(TransferRequest.class), eq(msg.idempotencyKey())))
                .thenThrow(new RuntimeException("DB error"));
        doThrow(new IOException("Channel closed")).when(channel).basicNack(anyLong(), anyBoolean(), anyBoolean());

        // Should not throw — the consumer logs the error but swallows it
        consumer.consume(msg, channel, deliveryTag);

        verify(channel).basicNack(deliveryTag, false, false);
    }
}
