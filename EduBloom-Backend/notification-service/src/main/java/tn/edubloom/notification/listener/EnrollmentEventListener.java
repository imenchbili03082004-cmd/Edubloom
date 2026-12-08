package tn.edubloom.notification.listener;

import tn.edubloom.enrollment.dto.EnrollmentEvent;
import tn.edubloom.notification.config.RabbitMQConfig;
import tn.edubloom.notification.service.NotificationService;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EnrollmentEventListener {

    private final NotificationService notificationService;

    public EnrollmentEventListener(
            NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @RabbitListener(
            queues = RabbitMQConfig.ENROLLMENT_CREATED_QUEUE
    )
    public void handleEnrollmentCreated(EnrollmentEvent event) {

        System.out.println(
                "Nouvelle inscription reçue : "
                        + event.enrollmentId()
        );

        notificationService.createEnrollmentNotification(event);
    }

    @RabbitListener(
            queues = RabbitMQConfig.ENROLLMENT_CANCELLED_QUEUE
    )
    public void handleEnrollmentCancelled(EnrollmentEvent event) {

        System.out.println(
                "Annulation reçue : "
                        + event.enrollmentId()
        );

        notificationService.createCancellationNotification(event);
    }
}