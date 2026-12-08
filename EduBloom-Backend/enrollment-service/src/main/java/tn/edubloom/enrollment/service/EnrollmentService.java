package tn.edubloom.enrollment.service;

import tn.edubloom.enrollment.dto.CreateEnrollmentRequest;
import tn.edubloom.enrollment.dto.EnrollmentResponse;
import tn.edubloom.enrollment.entity.Enrollment;
import tn.edubloom.enrollment.entity.EnrollmentStatus;
import tn.edubloom.enrollment.repository.EnrollmentRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final EnrollmentEventPublisher eventPublisher;

    public EnrollmentService(
            EnrollmentRepository enrollmentRepository,
            EnrollmentEventPublisher eventPublisher
    ) {
        this.enrollmentRepository = enrollmentRepository;
        this.eventPublisher = eventPublisher;
    }

    
    public EnrollmentResponse createEnrollment(
            CreateEnrollmentRequest request,
            Jwt jwt
    ) {
        Long studentId = getUserId(jwt);
        Long courseId = request.courseId();

        if (enrollmentRepository.existsByStudentIdAndCourseId(
                studentId, courseId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Vous êtes déjà inscrit à ce cours"
            );
        }

        Enrollment enrollment = new Enrollment(studentId, courseId);

        try {
            Enrollment savedEnrollment =
                    enrollmentRepository.saveAndFlush(enrollment);

            eventPublisher.publishCreated(savedEnrollment);

            return EnrollmentResponse.from(savedEnrollment);

        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Une inscription existe déjà pour ce cours"
            );
        }
    }

    
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getMyEnrollments(Jwt jwt) {
        Long studentId = getUserId(jwt);

        return enrollmentRepository.findByStudentId(studentId)
                .stream()
                .map(EnrollmentResponse::from)
                .toList();
    }

    
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getCourseEnrollments(Long courseId) {
        return enrollmentRepository.findByCourseId(courseId)
                .stream()
                .map(EnrollmentResponse::from)
                .toList();
    }

    
    @Transactional(readOnly = true)
    public EnrollmentResponse getEnrollmentById(
            Long enrollmentId,
            Jwt jwt
    ) {
        Enrollment enrollment = findEnrollment(enrollmentId);

        checkOwnershipOrAdmin(enrollment, jwt);

        return EnrollmentResponse.from(enrollment);
    }

    
    public EnrollmentResponse cancelEnrollment(
            Long enrollmentId,
            Jwt jwt
    ) {
        Enrollment enrollment = findEnrollment(enrollmentId);

        checkOwnershipOrAdmin(enrollment, jwt);

        if (enrollment.getStatus() == EnrollmentStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cette inscription est déjà annulée"
            );
        }

        enrollment.setStatus(EnrollmentStatus.CANCELLED);

        Enrollment updatedEnrollment =
                enrollmentRepository.save(enrollment);

        eventPublisher.publishCancelled(updatedEnrollment);

        return EnrollmentResponse.from(updatedEnrollment);
    }

    
    public EnrollmentResponse confirmEnrollment(Long enrollmentId) {
        Enrollment enrollment = findEnrollment(enrollmentId);

        if (enrollment.getStatus() == EnrollmentStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Impossible de confirmer une inscription annulée"
            );
        }

        enrollment.setStatus(EnrollmentStatus.CONFIRMED);

        return EnrollmentResponse.from(
                enrollmentRepository.save(enrollment)
        );
    }

    private Enrollment findEnrollment(Long id) {
        return enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Inscription introuvable"
                ));
    }

    private void checkOwnershipOrAdmin(
            Enrollment enrollment,
            Jwt jwt
    ) {
        if (isAdmin(jwt)) {
            return;
        }

        Long currentStudentId = getUserId(jwt);

        if (!enrollment.getStudentId().equals(currentStudentId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez pas accéder à cette inscription"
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