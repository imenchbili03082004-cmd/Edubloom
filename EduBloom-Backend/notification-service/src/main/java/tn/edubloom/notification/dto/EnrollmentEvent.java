package tn.edubloom.enrollment.dto;

import java.io.Serializable;
import java.time.LocalDateTime;

public record EnrollmentEvent(
        Long enrollmentId,
        Long studentId,
        Long courseId,
        String status,
        LocalDateTime eventDate
) implements Serializable {
}