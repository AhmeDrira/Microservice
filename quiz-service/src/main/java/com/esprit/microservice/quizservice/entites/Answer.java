package com.esprit.microservice.quizservice.entites;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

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
    private Question question;

    // getters et setters
}
