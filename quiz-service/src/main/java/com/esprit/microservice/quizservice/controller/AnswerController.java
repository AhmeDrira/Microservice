package com.esprit.microservice.quizservice.controller;

import com.esprit.microservice.quizservice.entites.Answer;
import com.esprit.microservice.quizservice.service.AnswerService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/answers")
public class AnswerController {

    private final AnswerService answerService;

    public AnswerController(AnswerService answerService) {
        this.answerService = answerService;
    }

    // CREATE / UPDATE
    @PostMapping
    public Answer createOrUpdate(@RequestBody Answer answer) {
        return answerService.createorupdateQuiz(answer);
    }

    // READ ALL
    @GetMapping
    public List<Answer> getAll() {
        return answerService.getAllQuizzes();
    }

    // READ BY ID
    @GetMapping("/{id}")
    public Optional<Answer> getById(@PathVariable Long id) {
        return answerService.getQuizById(id);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        answerService.deleteQuiz(id);
    }
}