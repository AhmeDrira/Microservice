package com.esprit.microservice.eventservice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.esprit.microservice.eventservice.Event;
@Repository
public interface EventRepository extends JpaRepository<Event,Long> {
}
