package tn.esprit.microservice.course.services;

import tn.esprit.microservice.course.entities.Course;

import java.util.List;

public interface IcourseService {

    public  Course saveCourse(Course course);
    public List<Course> getAllCourses();
    public Course getCourseById(Long id);
    void deleteCourse(Long id);

}
