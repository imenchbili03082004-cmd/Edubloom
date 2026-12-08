package tn.edubloom.course.repository;

import tn.edubloom.course.entity.Course;
import tn.edubloom.course.entity.CourseStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {

    List<Course> findByStatus(CourseStatus status);

    List<Course> findByInstructorId(Long instructorId);

    List<Course> findByTitleContainingIgnoreCaseAndStatus(
            String title,
            CourseStatus status
    );

    List<Course> findByCategoryIgnoreCaseAndStatus(
            String category,
            CourseStatus status
    );
}