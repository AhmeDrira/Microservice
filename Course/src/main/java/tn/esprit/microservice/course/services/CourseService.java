package tn.esprit.microservice.course.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tn.esprit.microservice.course.repositories.CourseRepo;
import tn.esprit.microservice.course.entities.Course;

import java.util.List;

@Service
public class CourseService implements IcourseService{

    @Autowired
    private CourseRepo courseRepo;

    @Override
    public Course saveCourse(Course course) {
        return courseRepo.save(course);
    }

    public void deleteCourse(Long id) {
            courseRepo.deleteById(id);
    }

    public Course getCourseById(Long id) {
        return courseRepo.findById(id).get();
    }

    public List<Course> getAllCourses() {
        return courseRepo.findAll();
    }



}
