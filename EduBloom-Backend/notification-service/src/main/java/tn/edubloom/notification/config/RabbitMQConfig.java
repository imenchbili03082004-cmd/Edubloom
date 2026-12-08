package tn.edubloom.notification.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.amqp.support.converter.SimpleMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE_NAME = "edubloom.events";

    public static final String ENROLLMENT_CREATED_QUEUE =
            "notification.enrollment.created";

    public static final String ENROLLMENT_CANCELLED_QUEUE =
            "notification.enrollment.cancelled";

    @Bean
    public DirectExchange enrollmentExchange() {
        return new DirectExchange(EXCHANGE_NAME, true, false);
    }

    @Bean
    public MessageConverter enrollmentEventMessageConverter() {
        SimpleMessageConverter converter = new SimpleMessageConverter();
        converter.addAllowedListPatterns(
                "tn.edubloom.enrollment.dto.EnrollmentEvent",
                "java.time.Ser"
        );
        return converter;
    }

    @Bean
    public SimpleRabbitListenerContainerFactory rabbitListenerContainerFactory(
            ConnectionFactory connectionFactory,
            MessageConverter enrollmentEventMessageConverter
    ) {
        SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
        factory.setConnectionFactory(connectionFactory);
        factory.setMessageConverter(enrollmentEventMessageConverter);
        return factory;
    }

    @Bean
    public Queue enrollmentCreatedQueue() {
        return new Queue(ENROLLMENT_CREATED_QUEUE, true);
    }

    @Bean
    public Queue enrollmentCancelledQueue() {
        return new Queue(ENROLLMENT_CANCELLED_QUEUE, true);
    }

    @Bean
    public Binding enrollmentCreatedBinding(
            Queue enrollmentCreatedQueue,
            DirectExchange enrollmentExchange) {

        return BindingBuilder
                .bind(enrollmentCreatedQueue)
                .to(enrollmentExchange)
                .with("enrollment.created");
    }

    @Bean
    public Binding enrollmentCancelledBinding(
            Queue enrollmentCancelledQueue,
            DirectExchange enrollmentExchange) {

        return BindingBuilder
                .bind(enrollmentCancelledQueue)
                .to(enrollmentExchange)
                .with("enrollment.cancelled");
    }
}