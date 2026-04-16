package com.esprit.microservice.quizservice.service;

import com.esprit.microservice.quizservice.entites.Question;
import com.esprit.microservice.quizservice.repository.QuestionRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@AllArgsConstructor
@Service
public class QuestionService {

    private final QuestionRepository questionRepository;

    // CREATE or UPDATE
    public Question createOrUpdateQuestion(Question question) {
        return questionRepository.save(question);
    }

    // READ ALL
    public List<Question> getAllQuestions() {
        return questionRepository.findAll();
    }

    // READ BY ID
    public Optional<Question> getQuestionById(Long id) {
        return questionRepository.findById(id);
    }

    // DELETE
    public void deleteQuestion(Long id) {
        questionRepository.deleteById(id);
    }
}