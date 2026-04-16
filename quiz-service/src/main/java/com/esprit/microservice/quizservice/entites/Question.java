package com.esprit.microservice.quizservice.entites;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String content;

    @Enumerated(EnumType.STRING)
    private QuestionType type; // SINGLE_CHOICE, MULTIPLE_CHOICE, TEXT

    @ManyToOne
    @JoinColumn(name = "quiz_id")
    @JsonBackReference("quiz-questions")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Quiz quiz;

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("question-answers")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Answer> answers = new ArrayList<>();

    @PrePersist
    public void onCreate() {
        if (type == null) {
            type = QuestionType.SINGLE_CHOICE;
        }
    }
}
