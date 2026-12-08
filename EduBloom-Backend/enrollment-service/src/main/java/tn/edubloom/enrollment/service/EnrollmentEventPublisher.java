package tn.edubloom.enrollment.service;

import tn.edubloom.enrollment.config.RabbitMQConfig;
import tn.edubloom.enrollment.dto.EnrollmentEvent;
import tn.edubloom.enrollment.entity.Enrollment;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class EnrollmentEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    @Value("${app.rabbitmq.enrollment-created-routing-key}")
    private String createdRoutingKey;

    @Value("${app.rabbitmq.enrollment-cancelled-routing-key}")
    private String cancelledRoutingKey;

    public EnrollmentEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishCreated(Enrollment enrollment) {
        EnrollmentEvent event = new EnrollmentEvent(
                enrollment.getId(),
                enrollment.getStudentId(),
                enrollment.getCourseId(),
                enrollment.getStatus().name(),
                LocalDateTime.now()
        );

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE_NAME,
                createdRoutingKey,
                event
        );
    }

    public void publishCancelled(Enrollment enrollment) {
        EnrollmentEvent event = new EnrollmentEvent(
                enrollment.getId(),
                enrollment.getStudentId(),
                enrollment.getCourseId(),
                enrollment.getStatus().name(),
                LocalDateTime.now()
        );

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE_NAME,
                cancelledRoutingKey,
                event
        );
    }
}