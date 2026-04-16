package com.esprit.microservice.quizservice.dto;

import java.util.List;

public final class QuizDtos {
    private QuizDtos() {
    }

    public record AnswerDto(
        Long id,
        String content,
        Boolean isCorrect
    ) {
    }

    public record QuestionDto(
        Long id,
        String content,
        String type,
        List<AnswerDto> answers
    ) {
    }

    public record QuizSummaryDto(
        Long id,
        String title,
        String description,
        Integer questions,
        String duration,
        Integer participants,
        String difficulty,
        String category,
        Integer passingScore,
        String status
    ) {
    }

    public record QuizDetailsDto(
        Long id,
        String title,
        String description,
        String duration,
        Integer participants,
        String difficulty,
        String category,
        Integer passingScore,
        String status,
        List<QuestionDto> questions
    ) {
    }

    public record AnswerUpsertRequest(
        Long id,
        String content,
        Boolean isCorrect
    ) {
    }

    public record QuestionUpsertRequest(
        Long id,
        String content,
        String type,
        List<AnswerUpsertRequest> answers
    ) {
    }

    public record QuizUpsertRequest(
        String title,
        String description,
        String duration,
        Integer participants,
        String difficulty,
        String category,
        Integer passingScore,
        String status,
        List<QuestionUpsertRequest> questions
    ) {
    }

    public record QuestionSubmissionRequest(
        Long questionId,
        List<Long> answerIds
    ) {
    }

    public record QuizSubmissionRequest(
        List<QuestionSubmissionRequest> answers
    ) {
    }

    public record QuizSubmissionResultDto(
        Integer score,
        Boolean passed,
        Integer correctAnswers,
        Integer totalQuestions,
        Integer passingScore
    ) {
    }

    public record QuizStatsDto(
        Long totalQuizzes,
        Long totalParticipants,
        Double averageScore,
        Double passRate
    ) {
    }
}
