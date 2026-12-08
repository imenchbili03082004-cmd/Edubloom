package tn.edubloom.notification.service;

import tn.edubloom.enrollment.dto.EnrollmentEvent;
import tn.edubloom.notification.entity.Notification;
import tn.edubloom.notification.repository.NotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void createEnrollmentNotification(EnrollmentEvent event) {

        Notification notification = new Notification();

        notification.setUserId(event.studentId());
        notification.setEnrollmentId(event.enrollmentId());
        notification.setCourseId(event.courseId());
        notification.setType("ENROLLMENT_CREATED");
        notification.setTitle("Nouvelle inscription");
        notification.setMessage(
                "Votre inscription au cours numéro "
                        + event.courseId()
                        + " a été enregistrée."
        );

        repository.save(notification);
    }

    @Transactional
    public void createCancellationNotification(EnrollmentEvent event) {

        Notification notification = new Notification();

        notification.setUserId(event.studentId());
        notification.setEnrollmentId(event.enrollmentId());
        notification.setCourseId(event.courseId());
        notification.setType("ENROLLMENT_CANCELLED");
        notification.setTitle("Inscription annulée");
        notification.setMessage(
                "Votre inscription au cours numéro "
                        + event.courseId()
                        + " a été annulée."
        );

        repository.save(notification);
    }

    public List<Notification> getMyNotifications(Long userId) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public Notification markAsRead(Long id, Long userId) {

        Notification notification = repository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Notification introuvable"
                ));

        notification.setRead(true);

        return repository.save(notification);
    }
}