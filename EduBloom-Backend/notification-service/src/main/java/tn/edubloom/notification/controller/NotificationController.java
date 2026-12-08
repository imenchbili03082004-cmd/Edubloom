package tn.edubloom.notification.controller;

import tn.edubloom.notification.dto.NotificationResponse;
import tn.edubloom.notification.entity.Notification;
import tn.edubloom.notification.service.NotificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(
            NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    private Long getUserId(Jwt jwt) {
        Number userId = jwt.getClaim("userId");

        if (userId == null) {
            throw new IllegalStateException(
                    "Le JWT ne contient pas le claim userId"
            );
        }

        return userId.longValue();
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<NotificationResponse>> getMyNotifications(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = getUserId(jwt);

        List<NotificationResponse> notifications =
                notificationService.getMyNotifications(userId)
                        .stream()
                        .map(NotificationResponse::from)
                        .toList();

        return ResponseEntity.ok(notifications);
    }

    @PatchMapping("/{id}/read")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<NotificationResponse> markAsRead(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = getUserId(jwt);

        Notification notification =
                notificationService.markAsRead(id, userId);

        return ResponseEntity.ok(
                NotificationResponse.from(notification)
        );
    }
}