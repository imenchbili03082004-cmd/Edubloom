package tn.edubloom.enrollment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CreateEnrollmentRequest(

        @NotNull(message = "L'identifiant du cours est obligatoire")
        @Positive(message = "L'identifiant du cours doit être positif")
        Long courseId

) {
}