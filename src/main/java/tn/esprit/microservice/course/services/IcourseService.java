package tn.esprit.microservice.course.services;

import tn.esprit.microservice.course.dto.CourseResponse;
import tn.esprit.microservice.course.entities.Course;

import java.util.List;

public interface IcourseService {
    Course saveCourse(Course course);
    void deleteCourse(Long id);
    Course getCourseById(Long id);
    List<Course> getAllCourses();
    List<CourseResponse> getAllCoursesWithInstructor();
    CourseResponse getCourseByIdWithInstructor(Long id);
    Course updateCourse(Long id, Course updatedCourse);
}