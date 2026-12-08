package tn.edubloom.course.service;

import tn.edubloom.course.dto.CreateCourseRequest;
import tn.edubloom.course.dto.CourseResponse;
import tn.edubloom.course.dto.UpdateCourseRequest;
import tn.edubloom.course.entity.Course;
import tn.edubloom.course.entity.CourseStatus;
import tn.edubloom.course.repository.CourseRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    
    public CourseResponse createCourse(
            CreateCourseRequest request,
            Jwt jwt
    ) {
        Long instructorId = getUserId(jwt);

        Course course = new Course(
                request.title().trim(),
                request.description().trim(),
                request.category().trim(),
                instructorId,
                request.price(),
                request.durationHours(),
                request.level()
        );

        Course savedCourse = courseRepository.save(course);

        return CourseResponse.from(savedCourse);
    }

    
    @Transactional(readOnly = true)
    public List<CourseResponse> getPublishedCourses() {
        return courseRepository.findByStatus(CourseStatus.PUBLISHED)
                .stream()
                .map(CourseResponse::from)
                .toList();
    }

    
    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Long id) {
        Course course = findCourseById(id);

        if (course.getStatus() != CourseStatus.PUBLISHED) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Cours introuvable"
            );
        }

        return CourseResponse.from(course);
    }

    
    @Transactional(readOnly = true)
    public List<CourseResponse> getMyCourses(Jwt jwt) {
        Long instructorId = getUserId(jwt);

        return courseRepository.findByInstructorId(instructorId)
                .stream()
                .map(CourseResponse::from)
                .toList();
    }

    
    @Transactional(readOnly = true)
    public List<CourseResponse> searchCourses(String keyword) {
        return courseRepository
                .findByTitleContainingIgnoreCaseAndStatus(
                        keyword.trim(),
                        CourseStatus.PUBLISHED
                )
                .stream()
                .map(CourseResponse::from)
                .toList();
    }

    
    @Transactional(readOnly = true)
    public List<CourseResponse> getCoursesByCategory(String category) {
        return courseRepository
                .findByCategoryIgnoreCaseAndStatus(
                        category.trim(),
                        CourseStatus.PUBLISHED
                )
                .stream()
                .map(CourseResponse::from)
                .toList();
    }

    
    public CourseResponse updateCourse(
            Long id,
            UpdateCourseRequest request,
            Jwt jwt
    ) {
        Course course = findCourseById(id);

        checkOwnershipOrAdmin(course, jwt);

        course.setTitle(request.title().trim());
        course.setDescription(request.description().trim());
        course.setCategory(request.category().trim());
        course.setPrice(request.price());
        course.setDurationHours(request.durationHours());
        course.setLevel(request.level());
        course.setStatus(request.status());

        Course updatedCourse = courseRepository.save(course);

        return CourseResponse.from(updatedCourse);
    }

    
    public void deleteCourse(Long id, Jwt jwt) {
        Course course = findCourseById(id);

        checkOwnershipOrAdmin(course, jwt);

        courseRepository.delete(course);
    }

    
    private Course findCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cours introuvable avec l'identifiant : " + id
                ));
    }

    
    private void checkOwnershipOrAdmin(Course course, Jwt jwt) {
        if (isAdmin(jwt)) {
            return;
        }

        Long currentUserId = getUserId(jwt);

        if (!course.getInstructorId().equals(currentUserId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez pas modifier ce cours"
            );
        }
    }

    private boolean isAdmin(Jwt jwt) {
        List<String> roles = jwt.getClaimAsStringList("roles");

        return roles != null && roles.contains("ADMIN");
    }

    private Long getUserId(Jwt jwt) {
        Object value = jwt.getClaim("userId");

        if (!(value instanceof Number number)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Identifiant utilisateur absent du token"
            );
        }

        return number.longValue();
    }
}