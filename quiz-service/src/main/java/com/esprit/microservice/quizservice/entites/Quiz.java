package com.esprit.microservice.quizservice.entites;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;
    private String duration;
    private Integer participants = 0;
    private String difficulty = "Beginner";
    private String category;
    private Integer passingScore = 70;
    private String status = "draft";

    private Double averageScore = 0.0;
    private Double passRate = 0.0;
    private Integer submissionsCount = 0;
    private Integer passedCount = 0;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    @OneToMany(mappedBy = "quiz", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("quiz-questions")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Question> questions = new ArrayList<>();

    @PrePersist
    public void onCreate() {
        final LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) {
            createdAt = now;
        }
        updatedAt = now;

        if (participants == null) {
            participants = 0;
        }
        if (difficulty == null || difficulty.isBlank()) {
            difficulty = "Beginner";
        }
        if (passingScore == null) {
            passingScore = 70;
        }
        if (status == null || status.isBlank()) {
            status = "draft";
        }
        if (averageScore == null) {
            averageScore = 0.0;
        }
        if (passRate == null) {
            passRate = 0.0;
        }
        if (submissionsCount == null) {
            submissionsCount = 0;
        }
        if (passedCount == null) {
            passedCount = 0;
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
