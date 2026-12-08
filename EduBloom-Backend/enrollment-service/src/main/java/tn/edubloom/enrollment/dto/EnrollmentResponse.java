package tn.edubloom.enrollment.dto;

import tn.edubloom.enrollment.entity.Enrollment;
import tn.edubloom.enrollment.entity.EnrollmentStatus;

import java.time.LocalDateTime;

public record EnrollmentResponse(
        Long id,
        Long studentId,
        Long courseId,
        EnrollmentStatus status,
        LocalDateTime enrolledAt,
        LocalDateTime updatedAt
) {

    public static EnrollmentResponse from(Enrollment enrollment) {
        return new EnrollmentResponse(
                enrollment.getId(),
                enrollment.getStudentId(),
                enrollment.getCourseId(),
                enrollment.getStatus(),
                enrollment.getEnrolledAt(),
                enrollment.getUpdatedAt()
        );
    }
}