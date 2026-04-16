package tn.esprit.microservice.course.Controllers;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import tn.esprit.microservice.course.dto.CourseResponse;
import tn.esprit.microservice.course.entities.Course;
import tn.esprit.microservice.course.services.CourseService;
import tn.esprit.microservice.course.services.IcourseService;

import java.util.List;

@RestController
@RequestMapping("/courses")
public class CourseController {

    @Value("${welcome.message}")
    private String welcomeMessage;

    private final IcourseService courseService;
    private final CourseService courseServiceFull;

    public CourseController(IcourseService courseService, CourseService courseServiceFull) {
        this.courseService = courseService;
        this.courseServiceFull = courseServiceFull;
    }

    @GetMapping("/welcome")
    public String welcome() {
        return welcomeMessage;
    }

    @PostMapping("/addCourse")
    public Course addCourse(@RequestBody Course course) {
        return courseService.saveCourse(course);
    }

    @GetMapping("/all")
    public List<Course> getAllCourses() {
        return courseService.getAllCourses();
    }

    @GetMapping("/all/with-instructor")
    public List<CourseResponse> getAllCoursesWithInstructor() {
        return courseServiceFull.getAllCoursesWithInstructor();
    }

    @GetMapping("/get/{id}")
    public Course getCourseById(@PathVariable Long id) {
        return courseService.getCourseById(id);
    }

    @GetMapping("/get/{id}/with-instructor")
    public CourseResponse getCourseByIdWithInstructor(@PathVariable Long id) {
        return courseServiceFull.getCourseByIdWithInstructor(id);
    }

    @DeleteMapping("/delete/{id}")
    public void deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
    }

    @PutMapping("/update/{id}")
    public Course updateCourse(@PathVariable Long id, @RequestBody Course course) {
        return courseService.updateCourse(id, course);
    }
}