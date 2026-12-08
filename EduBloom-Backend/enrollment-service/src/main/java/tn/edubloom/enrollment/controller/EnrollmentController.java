package tn.edubloom.enrollment.controller;

import tn.edubloom.enrollment.dto.CreateEnrollmentRequest;
import tn.edubloom.enrollment.dto.EnrollmentResponse;
import tn.edubloom.enrollment.service.EnrollmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    
    
    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<EnrollmentResponse> createEnrollment(
            @Valid @RequestBody CreateEnrollmentRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        EnrollmentResponse response =
                enrollmentService.createEnrollment(request, jwt);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    
    
    @GetMapping("/mine")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<EnrollmentResponse>> getMyEnrollments(
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ResponseEntity.ok(
                enrollmentService.getMyEnrollments(jwt)
        );
    }

    
    
    @GetMapping("/{id}")
    public ResponseEntity<EnrollmentResponse> getEnrollmentById(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ResponseEntity.ok(
                enrollmentService.getEnrollmentById(id, jwt)
        );
    }

    
    
    @DeleteMapping("/{id}")
    public ResponseEntity<EnrollmentResponse> cancelEnrollment(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ResponseEntity.ok(
                enrollmentService.cancelEnrollment(id, jwt)
        );
    }

    
    
    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<EnrollmentResponse>> getCourseEnrollments(
            @PathVariable Long courseId
    ) {
        return ResponseEntity.ok(
                enrollmentService.getCourseEnrollments(courseId)
        );
    }

    
    
    @PatchMapping("/{id}/confirm")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EnrollmentResponse> confirmEnrollment(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                enrollmentService.confirmEnrollment(id)
        );
    }
}