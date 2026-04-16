package com.esprit.microservice.quizservice.service;

import com.esprit.microservice.quizservice.client.NotificationClient;
import com.esprit.microservice.quizservice.client.UserServiceClient;
import com.esprit.microservice.quizservice.dto.QuizDtos.AnswerDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.AnswerUpsertRequest;
import com.esprit.microservice.quizservice.dto.NotificationRequest;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuestionDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuestionSubmissionRequest;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuestionUpsertRequest;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizDetailsDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizStatsDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizSubmissionRequest;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizSubmissionResultDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizSummaryDto;
import com.esprit.microservice.quizservice.dto.QuizDtos.QuizUpsertRequest;
import com.esprit.microservice.quizservice.dto.UserProfileDto;
import com.esprit.microservice.quizservice.entites.Answer;
import com.esprit.microservice.quizservice.entites.Question;
import com.esprit.microservice.quizservice.entites.QuestionType;
import com.esprit.microservice.quizservice.entites.Quiz;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import com.esprit.microservice.quizservice.repository.QuizRepository;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@AllArgsConstructor
@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final NotificationClient notificationClient;
    private final UserServiceClient userServiceClient;


    public QuizDetailsDto createQuiz(QuizUpsertRequest request) {
        final Quiz quiz = mapRequestToEntity(new Quiz(), request);
        final Quiz savedQuiz = quizRepository.save(quiz);
        notifyStudentsForNewQuiz(savedQuiz);
        return toDetailsDto(savedQuiz);
    }

    public Optional<QuizDetailsDto> updateQuiz(Long id, QuizUpsertRequest request) {
        return quizRepository.findById(id)
            .map(existingQuiz -> mapRequestToEntity(existingQuiz, request))
            .map(quizRepository::save)
            .map(this::toDetailsDto);
    }

    public List<QuizSummaryDto> getAllQuizzes() {
        return quizRepository.findAll().stream()
            .map(this::toSummaryDto)
            .toList();
    }

    public Optional<QuizDetailsDto> getQuizById(Long id) {
        return quizRepository.findById(id).map(this::toDetailsDto);
    }

    public boolean deleteQuiz(Long id) {
        if (!quizRepository.existsById(id)) {
            return false;
        }
        quizRepository.deleteById(id);
        return true;
    }

    public QuizStatsDto getStats() {
        final List<Quiz> quizzes = quizRepository.findAll();

        final long totalQuizzes = quizzes.size();
        final long totalParticipants = quizzes.stream()
            .mapToLong(quiz -> safeInt(quiz.getParticipants()))
            .sum();

        final long totalSubmissions = quizzes.stream()
            .mapToLong(quiz -> safeInt(quiz.getSubmissionsCount()))
            .sum();

        final long totalPassed = quizzes.stream()
            .mapToLong(quiz -> safeInt(quiz.getPassedCount()))
            .sum();

        final double weightedScoreSum = quizzes.stream()
            .mapToDouble(quiz -> safeDouble(quiz.getAverageScore()) * safeInt(quiz.getSubmissionsCount()))
            .sum();

        final double averageScore = totalSubmissions > 0 ? weightedScoreSum / totalSubmissions : 0.0;
        final double passRate = totalSubmissions > 0 ? (totalPassed * 100.0) / totalSubmissions : 0.0;

        return new QuizStatsDto(totalQuizzes, totalParticipants, round2(averageScore), round2(passRate));
    }

    public Optional<QuizSubmissionResultDto> submitQuiz(Long quizId, QuizSubmissionRequest request) {
        return quizRepository.findById(quizId).map(quiz -> {
            final Map<Long, Set<Long>> selectedAnswersByQuestion = new HashMap<>();

            if (request != null && request.answers() != null) {
                for (QuestionSubmissionRequest item : request.answers()) {
                    if (item == null || item.questionId() == null) {
                        continue;
                    }
                    final Set<Long> selectedIds = item.answerIds() == null
                        ? Set.of()
                        : item.answerIds().stream().filter(java.util.Objects::nonNull).collect(Collectors.toSet());
                    selectedAnswersByQuestion.put(item.questionId(), selectedIds);
                }
            }

            final List<Question> gradableQuestions = quiz.getQuestions().stream()
                .filter(question -> question.getType() != QuestionType.TEXT)
                .toList();

            final int totalQuestions = gradableQuestions.size();
            int correctAnswers = 0;

            for (Question question : gradableQuestions) {
                final Set<Long> correctIds = question.getAnswers().stream()
                    .filter(answer -> Boolean.TRUE.equals(answer.getIsCorrect()))
                    .map(Answer::getId)
                    .collect(Collectors.toSet());

                final Set<Long> selectedIds = selectedAnswersByQuestion.getOrDefault(question.getId(), Set.of());

                if (correctIds.equals(selectedIds)) {
                    correctAnswers++;
                }
            }

            final int score = totalQuestions > 0
                ? (int) Math.round((correctAnswers * 100.0) / totalQuestions)
                : 0;

            final int passingScore = safeInt(quiz.getPassingScore(), 70);
            final boolean passed = score >= passingScore;

            final int participants = safeInt(quiz.getParticipants()) + 1;
            final int submissionsCount = safeInt(quiz.getSubmissionsCount()) + 1;
            final int passedCount = safeInt(quiz.getPassedCount()) + (passed ? 1 : 0);
            final double previousAverage = safeDouble(quiz.getAverageScore());
            final double newAverage = ((previousAverage * (submissionsCount - 1)) + score) / submissionsCount;
            final double newPassRate = (passedCount * 100.0) / submissionsCount;

            quiz.setParticipants(participants);
            quiz.setSubmissionsCount(submissionsCount);
            quiz.setPassedCount(passedCount);
            quiz.setAverageScore(round2(newAverage));
            quiz.setPassRate(round2(newPassRate));
            quizRepository.save(quiz);

            return new QuizSubmissionResultDto(score, passed, correctAnswers, totalQuestions, passingScore);
        });
    }

    private Quiz mapRequestToEntity(Quiz quiz, QuizUpsertRequest request) {
        if (request == null) {
            return quiz;
        }

        if (request.title() != null) {
            quiz.setTitle(request.title().trim());
        }
        if (request.description() != null) {
            quiz.setDescription(request.description().trim());
        }
        if (request.duration() != null) {
            quiz.setDuration(request.duration().trim());
        }
        if (request.participants() != null) {
            quiz.setParticipants(Math.max(0, request.participants()));
        }
        if (request.difficulty() != null && !request.difficulty().isBlank()) {
            quiz.setDifficulty(request.difficulty().trim());
        }
        if (request.category() != null) {
            quiz.setCategory(request.category().trim());
        }
        if (request.passingScore() != null) {
            quiz.setPassingScore(Math.max(0, Math.min(100, request.passingScore())));
        }
        if (request.status() != null && !request.status().isBlank()) {
            quiz.setStatus(request.status().trim().toLowerCase(Locale.ROOT));
        }

        if (request.questions() != null) {
            quiz.getQuestions().clear();

            for (QuestionUpsertRequest questionRequest : request.questions()) {
                if (questionRequest == null) {
                    continue;
                }

                final Question question = new Question();
                question.setContent(safeText(questionRequest.content()));
                question.setType(toQuestionType(questionRequest.type()));
                question.setQuiz(quiz);

                if (questionRequest.answers() != null) {
                    for (AnswerUpsertRequest answerRequest : questionRequest.answers()) {
                        if (answerRequest == null) {
                            continue;
                        }

                        final Answer answer = new Answer();
                        answer.setContent(safeText(answerRequest.content()));
                        answer.setIsCorrect(Boolean.TRUE.equals(answerRequest.isCorrect()));
                        answer.setQuestion(question);
                        question.getAnswers().add(answer);
                    }
                }

                quiz.getQuestions().add(question);
            }
        }

        if (quiz.getParticipants() == null) {
            quiz.setParticipants(0);
        }
        if (quiz.getDifficulty() == null || quiz.getDifficulty().isBlank()) {
            quiz.setDifficulty("Beginner");
        }
        if (quiz.getPassingScore() == null) {
            quiz.setPassingScore(70);
        }
        if (quiz.getStatus() == null || quiz.getStatus().isBlank()) {
            quiz.setStatus("draft");
        }

        return quiz;
    }

    private QuizSummaryDto toSummaryDto(Quiz quiz) {
        return new QuizSummaryDto(
            quiz.getId(),
            safeText(quiz.getTitle()),
            safeText(quiz.getDescription()),
            quiz.getQuestions() == null ? 0 : quiz.getQuestions().size(),
            safeText(quiz.getDuration()),
            safeInt(quiz.getParticipants()),
            safeDifficulty(quiz.getDifficulty()),
            safeText(quiz.getCategory()),
            safeInt(quiz.getPassingScore(), 70),
            safeStatus(quiz.getStatus())
        );
    }

    private QuizDetailsDto toDetailsDto(Quiz quiz) {
        final List<QuestionDto> questions = quiz.getQuestions().stream()
            .map(question -> new QuestionDto(
                question.getId(),
                safeText(question.getContent()),
                fromQuestionType(question.getType()),
                question.getAnswers().stream()
                    .map(answer -> new AnswerDto(answer.getId(), safeText(answer.getContent()), Boolean.TRUE.equals(answer.getIsCorrect())))
                    .toList()
            ))
            .toList();

        return new QuizDetailsDto(
            quiz.getId(),
            safeText(quiz.getTitle()),
            safeText(quiz.getDescription()),
            safeText(quiz.getDuration()),
            safeInt(quiz.getParticipants()),
            safeDifficulty(quiz.getDifficulty()),
            safeText(quiz.getCategory()),
            safeInt(quiz.getPassingScore(), 70),
            safeStatus(quiz.getStatus()),
            questions
        );
    }

    private QuestionType toQuestionType(String rawType) {
        if (rawType == null || rawType.isBlank()) {
            return QuestionType.SINGLE_CHOICE;
        }

        final String normalized = rawType.trim().toLowerCase(Locale.ROOT);

        return switch (normalized) {
            case "single", "single_choice", "single-choice" -> QuestionType.SINGLE_CHOICE;
            case "multiple", "multiple_choice", "multiple-choice" -> QuestionType.MULTIPLE_CHOICE;
            case "text" -> QuestionType.TEXT;
            default -> QuestionType.SINGLE_CHOICE;
        };
    }

    private String fromQuestionType(QuestionType questionType) {
        if (questionType == null) {
            return "single";
        }

        return switch (questionType) {
            case SINGLE_CHOICE -> "single";
            case MULTIPLE_CHOICE -> "multiple";
            case TEXT -> "text";
        };
    }

    private String safeText(String value) {
        return value == null ? "" : value;
    }

    private String safeDifficulty(String value) {
        if (value == null || value.isBlank()) {
            return "Beginner";
        }
        final String normalized = value.trim().toLowerCase(Locale.ROOT);
        return switch (normalized) {
            case "beginner" -> "Beginner";
            case "intermediate" -> "Intermediate";
            case "advanced" -> "Advanced";
            default -> "Beginner";
        };
    }

    private String safeStatus(String value) {
        if (value == null || value.isBlank()) {
            return "draft";
        }
        final String normalized = value.trim().toLowerCase(Locale.ROOT);
        return switch (normalized) {
            case "published" -> "published";
            case "archived" -> "archived";
            default -> "draft";
        };
    }

    private int safeInt(Integer value) {
        return safeInt(value, 0);
    }

    private int safeInt(Integer value, int fallback) {
        return value == null ? fallback : value;
    }

    private double safeDouble(Double value) {
        return value == null ? 0.0 : value;
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private void notifyStudentsForNewQuiz(Quiz quiz) {
        try {
            final List<UserProfileDto> students = userServiceClient.getUsersByRole("STUDENT");

            if (students == null || students.isEmpty()) {
                return;
            }

            for (UserProfileDto student : students) {
                if (student == null || student.getKeycloakId() == null || student.getKeycloakId().isBlank()) {
                    continue;
                }

                final NotificationRequest request = new NotificationRequest(
                    student.getKeycloakId(),
                    "New Quiz Available",
                    "A new quiz '" + safeText(quiz.getTitle()) + "' has been added.",
                    "NEW_QUIZ"
                );

                try {
                    notificationClient.sendNotification(request);
                } catch (Exception exception) {
                    System.err.println("Failed to notify student " + student.getKeycloakId() + " for quiz " + quiz.getId() + ": " + exception.getMessage());
                }
            }
        } catch (Exception exception) {
            System.err.println("Failed to fetch students for quiz notifications: " + exception.getMessage());
        }
    }
}
