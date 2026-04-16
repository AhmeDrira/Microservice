package com.esprit.microservice.quizservice.repository;

import com.esprit.microservice.quizservice.entites.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    // CRUD operations already provided by JpaRepository
}