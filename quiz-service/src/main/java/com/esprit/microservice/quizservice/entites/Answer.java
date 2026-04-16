package com.esprit.microservice.quizservice.entites;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Answer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String content;   // texte de la réponse
    private Boolean isCorrect; // vraie ou fausse

    @ManyToOne
    @JoinColumn(name = "question_id")
    @JsonBackReference("question-answers")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Question question;

    @PrePersist
    public void onCreate() {
        if (isCorrect == null) {
            isCorrect = Boolean.FALSE;
        }
    }
}
