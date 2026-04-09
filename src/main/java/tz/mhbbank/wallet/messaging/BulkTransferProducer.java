package tz.mhbbank.wallet.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class BulkTransferProducer {

    private final RabbitTemplate rabbitTemplate;

    @Value("${app.rabbitmq.exchange}") private String exchange;
    @Value("${app.rabbitmq.routing-key}") private String routingKey;

    public void send(BulkTransferMessage message) {
        log.info("Queuing bulk transfer: idempotencyKey={} sender={} amount={}",
            message.idempotencyKey(), message.senderUserId(), message.amount());
        rabbitTemplate.convertAndSend(exchange, routingKey, message);
    }
}
