package tn.esprit.microservice.course.dto;

public class CourseResponse {

    private Long id;
    private String title;
    private String description;
    private Double price;
    private String duration;
    private String instructorName;
    private String instructorEmail;

    // Constructeurs
    public CourseResponse() {}

    public CourseResponse(Long id, String title, String description, Double price,
                          String duration, String instructorName, String instructorEmail) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.price = price;
        this.duration = duration;
        this.instructorName = instructorName;
        this.instructorEmail = instructorEmail;
    }

    // Builder manuel
    public static CourseResponseBuilder builder() {
        return new CourseResponseBuilder();
    }

    public static class CourseResponseBuilder {
        private Long id;
        private String title;
        private String description;
        private Double price;
        private String duration;
        private String instructorName;
        private String instructorEmail;

        public CourseResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public CourseResponseBuilder title(String title) {
            this.title = title;
            return this;
        }

        public CourseResponseBuilder description(String description) {
            this.description = description;
            return this;
        }

        public CourseResponseBuilder price(Double price) {
            this.price = price;
            return this;
        }

        public CourseResponseBuilder duration(String duration) {
            this.duration = duration;
            return this;
        }

        public CourseResponseBuilder instructorName(String instructorName) {
            this.instructorName = instructorName;
            return this;
        }

        public CourseResponseBuilder instructorEmail(String instructorEmail) {
            this.instructorEmail = instructorEmail;
            return this;
        }

        public CourseResponse build() {
            return new CourseResponse(id, title, description, price, duration, instructorName, instructorEmail);
        }
    }

    // Getters et Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getInstructorName() {
        return instructorName;
    }

    public void setInstructorName(String instructorName) {
        this.instructorName = instructorName;
    }

    public String getInstructorEmail() {
        return instructorEmail;
    }

    public void setInstructorEmail(String instructorEmail) {
        this.instructorEmail = instructorEmail;
    }
}