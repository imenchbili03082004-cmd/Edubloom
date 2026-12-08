package tn.edubloom.enrollment.config;

import org.springframework.amqp.core.DirectExchange;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE_NAME = "edubloom.events";

    @Bean
    public DirectExchange enrollmentExchange() {
        return new DirectExchange(EXCHANGE_NAME, true, false);
    }
}