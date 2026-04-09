package tz.mhbbank.wallet.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@Slf4j
public class RabbitMQConfig {

    @Value("${app.rabbitmq.exchange}") private String exchange;
    @Value("${app.rabbitmq.queue}")    private String queue;
    @Value("${app.rabbitmq.dlq}")      private String dlq;
    @Value("${app.rabbitmq.routing-key}") private String routingKey;

    @Bean
    public DirectExchange transferExchange() {
        return ExchangeBuilder.directExchange(exchange).durable(true).build();
    }

    @Bean
    public Queue transferQueue() {
        return QueueBuilder.durable(queue)
            .withArgument("x-dead-letter-exchange", "")           // default exchange
            .withArgument("x-dead-letter-routing-key", dlq)
            .build();
    }

    @Bean
    public Queue deadLetterQueue() {
        return QueueBuilder.durable(dlq).build();
    }

    @Bean
    public Binding transferBinding() {
        return BindingBuilder.bind(transferQueue()).to(transferExchange()).with(routingKey);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate rt = new RabbitTemplate(connectionFactory);
        rt.setMessageConverter(jsonMessageConverter());
        rt.setConfirmCallback((correlationData, ack, cause) -> {
            if (!ack) {
                log.error("Publisher confirm NACK: correlationData={} cause={}", correlationData, cause);
            }
        });
        return rt;
    }
}
