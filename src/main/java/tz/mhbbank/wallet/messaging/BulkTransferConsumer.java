package tz.mhbbank.wallet.messaging;

import com.rabbitmq.client.Channel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.support.AmqpHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;
import tz.mhbbank.wallet.dto.request.TransferRequest;
import tz.mhbbank.wallet.service.TransferService;

import java.io.IOException;

@Component
@RequiredArgsConstructor
@Slf4j
public class BulkTransferConsumer {

    private final TransferService transferService;

    @RabbitListener(queues = "${app.rabbitmq.queue}", ackMode = "MANUAL", concurrency = "3")
    public void consume(BulkTransferMessage msg,
                        Channel channel,
                        @Header(AmqpHeaders.DELIVERY_TAG) long tag) {
        try {
            log.info("Processing bulk transfer: idempotencyKey={} sender={} amount={}",
                msg.idempotencyKey(), msg.senderUserId(), msg.amount());

            TransferRequest req = new TransferRequest(
                msg.receiverWalletId(),
                msg.amount(),
                msg.currency(),
                "Bulk transfer"
            );

            transferService.transfer(msg.senderUserId(), req, msg.idempotencyKey());

            channel.basicAck(tag, false);
            log.info("Bulk transfer ACKed: key={}", msg.idempotencyKey());

        } catch (Exception ex) {
            log.error("Bulk transfer failed — routing to DLQ: key={} error={}",
                msg.idempotencyKey(), ex.getMessage(), ex);
            try {
                channel.basicNack(tag, false, false); // do not requeue → goes to DLQ
            } catch (IOException e) {
                log.error("NACK failed", e);
            }
        }
    }
}
