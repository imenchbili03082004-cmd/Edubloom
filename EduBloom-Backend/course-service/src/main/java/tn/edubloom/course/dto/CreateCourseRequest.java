package tn.edubloom.course.dto;

import tn.edubloom.course.entity.CourseLevel;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CreateCourseRequest(

        @NotBlank(message = "Le titre est obligatoire")
        @Size(max = 150, message = "Le titre ne doit pas dépasser 150 caractères")
        String title,

        @NotBlank(message = "La description est obligatoire")
        @Size(max = 3000, message = "La description ne doit pas dépasser 3000 caractères")
        String description,

        @NotBlank(message = "La catégorie est obligatoire")
        @Size(max = 100)
        String category,

        @NotNull(message = "Le prix est obligatoire")
        @DecimalMin(value = "0.0", inclusive = true, message = "Le prix doit être positif ou nul")
        @Digits(integer = 8, fraction = 2)
        BigDecimal price,

        @NotNull(message = "La durée est obligatoire")
        @Min(value = 1, message = "La durée minimale est une heure")
        Integer durationHours,

        @NotNull(message = "Le niveau est obligatoire")
        CourseLevel level

) {
}