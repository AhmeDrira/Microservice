package com.esprit.microservice.quizservice.repository;



import com.esprit.microservice.quizservice.entites.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    // JpaRepository fournit déjà toutes les opérations CRUD de base
}
