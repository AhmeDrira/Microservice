package com.esprit.microservice.quizservice.service;
import com.esprit.microservice.quizservice.entites.Answer;
import com.esprit.microservice.quizservice.entites.Quiz;
import com.esprit.microservice.quizservice.repository.AnswerRepository;
import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.esprit.microservice.quizservice.repository.QuizRepository;

import java.util.List;
import java.util.Optional;

@AllArgsConstructor
@Service
public class AnswerService {
    private final AnswerRepository answerRepository;

    // CREATE
    public Answer createorupdateQuiz(Answer answer) {
        return answerRepository.save(answer);
    }

    // READ ALL
    public List<Answer> getAllQuizzes() {
        return answerRepository.findAll();
    }

    // READ BY ID
    public Optional<Answer> getQuizById(Long id) {
        return answerRepository.findById(id);
    }



    // DELETE
    public void deleteQuiz(Long id) {
        answerRepository.deleteById(id);
    }
}
