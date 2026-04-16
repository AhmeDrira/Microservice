package com.esprit.microservice.quizservice.repository;

import com.esprit.microservice.quizservice.entites.Answer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AnswerRepository extends JpaRepository<Answer, Long> {
}
