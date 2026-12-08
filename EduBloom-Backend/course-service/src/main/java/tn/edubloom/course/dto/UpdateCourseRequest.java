package tn.edubloom.course.dto;

import tn.edubloom.course.entity.CourseLevel;
import tn.edubloom.course.entity.CourseStatus;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record UpdateCourseRequest(

        @NotBlank
        @Size(max = 150)
        String title,

        @NotBlank
        @Size(max = 3000)
        String description,

        @NotBlank
        @Size(max = 100)
        String category,

        @NotNull
        @DecimalMin("0.0")
        @Digits(integer = 8, fraction = 2)
        BigDecimal price,

        @NotNull
        @Min(1)
        Integer durationHours,

        @NotNull
        CourseLevel level,

        @NotNull
        CourseStatus status

) {
}