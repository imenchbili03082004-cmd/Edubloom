package tn.edubloom.notification.dto;

import tn.edubloom.notification.entity.Notification;
import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        Long userId,
        Long enrollmentId,
        Long courseId,
        String type,
        String title,
        String message,
        boolean isRead,
        LocalDateTime createdAt
) {

    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getUserId(),
                notification.getEnrollmentId(),
                notification.getCourseId(),
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}