package tn.esprit.microservice.course.repositories;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.esprit.microservice.course.entities.Course;

@Repository
public interface CourseRepo extends JpaRepository<Course, Long> {
}
