package com.esprit.microservice.quizservice.controller;

import com.esprit.microservice.quizservice.entites.Quiz;
import org.springframework.web.bind.annotation.*;
import com.esprit.microservice.quizservice.service.QuizService;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/quizzes")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @PostMapping
    public Quiz createOrUpdate(@RequestBody Quiz quiz) {
        return quizService.createorupdateQuiz(quiz);
    }

    @GetMapping
    public List<Quiz> getAll() {
        return quizService.getAllQuizzes();
    }

    @GetMapping("/{id}")
    public Optional<Quiz> getById(@PathVariable Long id) {
        return quizService.getQuizById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        quizService.deleteQuiz(id);
    }
}
