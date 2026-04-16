package com.esprit.microservice.quizservice.controller;

import com.esprit.microservice.quizservice.dto.QuizDtos.QuizDetailsDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizStatsDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizSubmissionRequest;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizSubmissionResultDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizSummaryDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizUpsertRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.esprit.microservice.quizservice.service.QuizService;

import java.util.List;

@RestController
@RequestMapping("/quizzes")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @PostMapping
    public ResponseEntity<QuizDetailsDto> create(@RequestBody QuizUpsertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(quizService.createQuiz(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<QuizDetailsDto> update(@PathVariable Long id, @RequestBody QuizUpsertRequest request) {
        return quizService.updateQuiz(id, request)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping
    public List<QuizSummaryDto> getAll() {
        return quizService.getAllQuizzes();
    }

    @GetMapping("/stats")
    public QuizStatsDto getStats() {
        return quizService.getStats();
    }

    @GetMapping("/{id}")
    public ResponseEntity<QuizDetailsDto> getById(@PathVariable Long id) {
        return quizService.getQuizById(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<QuizSubmissionResultDto> submit(@PathVariable Long id, @RequestBody QuizSubmissionRequest request) {
        return quizService.submitQuiz(id, request)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        final boolean deleted = quizService.deleteQuiz(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
