package tn.edubloom.course.dto;

import tn.edubloom.course.entity.Course;
import tn.edubloom.course.entity.CourseLevel;
import tn.edubloom.course.entity.CourseStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CourseResponse(
        Long id,
        String title,
        String description,
        String category,
        Long instructorId,
        BigDecimal price,
        Integer durationHours,
        CourseLevel level,
        CourseStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static CourseResponse from(Course course) {
        return new CourseResponse(
                course.getId(),
                course.getTitle(),
                course.getDescription(),
                course.getCategory(),
                course.getInstructorId(),
                course.getPrice(),
                course.getDurationHours(),
                course.getLevel(),
                course.getStatus(),
                course.getCreatedAt(),
                course.getUpdatedAt()
        );
    }
}