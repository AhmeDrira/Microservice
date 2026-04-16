package com.esprit.microservice.eventservice;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "event_registrations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Registration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    Long id;

    @JsonProperty("eventId")
    Long eventId;

    @JsonProperty("studentId")
    String studentId;

    @JsonProperty("eventName")
    String eventName;

    @JsonProperty("eventDate")
    LocalDate eventDate;

    @JsonProperty("eventLieu")
    String eventLieu;

    @JsonProperty("registeredAt")
    @Column(nullable = false)
    LocalDateTime registeredAt = LocalDateTime.now();
}
