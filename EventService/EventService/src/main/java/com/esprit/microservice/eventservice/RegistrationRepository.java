package com.esprit.microservice.eventservice;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    boolean existsByEventIdAndStudentId(Long eventId, String studentId);

    List<Registration> findByStudentIdOrderByRegisteredAtDesc(String studentId);
}
