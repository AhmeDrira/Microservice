package tn.esprit.microservice.course.Controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import tn.esprit.microservice.course.services.IcourseService;
import tn.esprit.microservice.course.entities.Course;

import java.util.List;

@RestController
@RequestMapping("/courses")
public class CourseController {


    @Value("${welcome.message}")

    private String welcomeMessage;



    @GetMapping("/welcome")

    public String welcome() {

        return welcomeMessage;

    }



    @Autowired
    private IcourseService courseService;


    @PostMapping("/addCourse")
    public Course addCourse(@RequestBody Course course) {
        return courseService.saveCourse(course);
    }


    @GetMapping("/all")
    public List<Course> getAllCourses() {
        return courseService.getAllCourses();
    }


    @GetMapping("/get/{id}")
    public Course getCourseById(@PathVariable Long id) {
        return courseService.getCourseById(id);
    }


    @DeleteMapping("/delete/{id}")
    public void deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
    }
}