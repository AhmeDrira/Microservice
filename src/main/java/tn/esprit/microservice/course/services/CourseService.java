package tn.esprit.microservice.course.services;

import org.springframework.stereotype.Service;
import tn.esprit.microservice.course.client.UserServiceClient;
import tn.esprit.microservice.course.dto.CourseResponse;
import tn.esprit.microservice.course.dto.InstructorInfo;
import tn.esprit.microservice.course.entities.Course;
import tn.esprit.microservice.course.repositories.CourseRepo;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CourseService implements IcourseService {

    private final CourseRepo courseRepo;
    private final UserServiceClient userServiceClient;

    public CourseService(CourseRepo courseRepo, UserServiceClient userServiceClient) {
        this.courseRepo = courseRepo;
        this.userServiceClient = userServiceClient;
    }

    @Override
    public Course saveCourse(Course course) {
        return courseRepo.save(course);
    }

    @Override
    public void deleteCourse(Long id) {
        courseRepo.deleteById(id);
    }

    @Override
    public Course getCourseById(Long id) {
        return courseRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Cours non trouvé avec l'ID : " + id));
    }

    @Override
    public List<Course> getAllCourses() {
        return courseRepo.findAll();
    }

    // Retourne les cours avec les infos instructeur
    public List<CourseResponse> getAllCoursesWithInstructor() {
        List<Course> courses = courseRepo.findAll();

        return courses.stream()
                .map(course -> {
                    InstructorInfo instructor = null;
                    try {
                        if (course.getInstructorId() != null && !course.getInstructorId().isEmpty()) {
                            instructor = userServiceClient.getUserInfo(course.getInstructorId());
                        }
                    } catch (Exception e) {
                        System.err.println("Instructeur non trouvé pour l'ID : " + course.getInstructorId());
                    }

                    String firstName = (instructor != null) ? instructor.getFirstName() : "Inconnu";
                    String lastName = (instructor != null) ? instructor.getLastName() : "";
                    String email = (instructor != null) ? instructor.getEmail() : "";

                    return CourseResponse.builder()
                            .id(course.getId())
                            .title(course.getTitle())
                            .description(course.getDescription())
                            .price(course.getPrice())
                            .duration(course.getDuration())
                            .instructorName(firstName + " " + lastName)
                            .instructorEmail(email)
                            .build();
                })
                .collect(Collectors.toList());
    }

    // Retourne un cours avec les infos instructeur
    public CourseResponse getCourseByIdWithInstructor(Long id) {
        Course course = getCourseById(id);

        InstructorInfo instructor = null;
        try {
            if (course.getInstructorId() != null && !course.getInstructorId().isEmpty()) {
                instructor = userServiceClient.getUserInfo(course.getInstructorId());
            }
        } catch (Exception e) {
            System.err.println("Instructeur non trouvé pour l'ID : " + course.getInstructorId());
        }

        String firstName = (instructor != null) ? instructor.getFirstName() : "Inconnu";
        String lastName = (instructor != null) ? instructor.getLastName() : "";
        String email = (instructor != null) ? instructor.getEmail() : "";

        return CourseResponse.builder()
                .id(course.getId())
                .title(course.getTitle())
                .description(course.getDescription())
                .price(course.getPrice())
                .duration(course.getDuration())
                .instructorName(firstName + " " + lastName)
                .instructorEmail(email)
                .build();
    }
    @Override
    public Course updateCourse(Long id, Course updatedCourse) {
        // 1. Vérifier que le cours existe
        Course existingCourse = courseRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Cours non trouvé avec l'ID : " + id));

        // 2. Mettre à jour les champs (sans écraser l'ID)
        existingCourse.setTitle(updatedCourse.getTitle());
        existingCourse.setDescription(updatedCourse.getDescription());
        existingCourse.setPrice(updatedCourse.getPrice());
        existingCourse.setDuration(updatedCourse.getDuration());

        // Optionnel : mettre à jour l'instructeur si fourni
        if (updatedCourse.getInstructorId() != null && !updatedCourse.getInstructorId().isEmpty()) {
            existingCourse.setInstructorId(updatedCourse.getInstructorId());
        }

        // 3. Sauvegarder
        return courseRepo.save(existingCourse);
    }
}