package com.esprit.microservice.quizservice.service;


import com.esprit.microservice.quizservice.entites.Quiz;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import com.esprit.microservice.quizservice.repository.QuizRepository;

import java.util.List;
import java.util.Optional;

@AllArgsConstructor
@Service
public class QuizService {

    private final QuizRepository quizRepository;


    // CREATE
    public Quiz createorupdateQuiz(Quiz quiz) {
        return quizRepository.save(quiz);
    }

    // READ ALL
    public List<Quiz> getAllQuizzes() {
        return quizRepository.findAll();
    }

    // READ BY ID
    public Optional<Quiz> getQuizById(Long id) {
        return quizRepository.findById(id);
    }



    // DELETE
    public void deleteQuiz(Long id) {
        quizRepository.deleteById(id);
    }
}
