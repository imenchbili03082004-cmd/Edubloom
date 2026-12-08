package tn.edubloom.course.controller;

import tn.edubloom.course.dto.CourseResponse;
import tn.edubloom.course.dto.CreateCourseRequest;
import tn.edubloom.course.dto.UpdateCourseRequest;
import tn.edubloom.course.service.CourseService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    
    
    @PostMapping
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    public ResponseEntity<CourseResponse> createCourse(
            @Valid @RequestBody CreateCourseRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        CourseResponse response =
                courseService.createCourse(request, jwt);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    
    
    @GetMapping
    public ResponseEntity<List<CourseResponse>> getAllCourses() {
        return ResponseEntity.ok(
                courseService.getPublishedCourses()
        );
    }

    
    
    @GetMapping("/{id}")
    public ResponseEntity<CourseResponse> getCourseById(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                courseService.getCourseById(id)
        );
    }

    
    
    @GetMapping("/mine")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    public ResponseEntity<List<CourseResponse>> getMyCourses(
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ResponseEntity.ok(
                courseService.getMyCourses(jwt)
        );
    }

    
    
    @GetMapping("/search")
    public ResponseEntity<List<CourseResponse>> searchCourses(
            @RequestParam String keyword
    ) {
        return ResponseEntity.ok(
                courseService.searchCourses(keyword)
        );
    }

    
    
    @GetMapping("/category/{category}")
    public ResponseEntity<List<CourseResponse>> getCoursesByCategory(
            @PathVariable String category
    ) {
        return ResponseEntity.ok(
                courseService.getCoursesByCategory(category)
        );
    }

    
    
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    public ResponseEntity<CourseResponse> updateCourse(
            @PathVariable Long id,
            @Valid @RequestBody UpdateCourseRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ResponseEntity.ok(
                courseService.updateCourse(id, request, jwt)
        );
    }

    
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    public ResponseEntity<Void> deleteCourse(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        courseService.deleteCourse(id, jwt);

        return ResponseEntity.noContent().build();
    }
}