package com.esprit.microservice.eventservice;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    Long id;
    @JsonProperty("name")
    String name;
    @JsonProperty("description")
    String description;
    @JsonProperty("type")
    String type;

    @JsonProperty("dateDebut")
    @Column(name = "date_debut")
    LocalDate dateDebut;

    @JsonProperty("dateFin")
    @Column(name = "date_fin")
    LocalDate dateFin;
    @JsonProperty("lieu")
    String lieu;

    @JsonProperty("capaciteMax")
    @Column(name = "capacite_max")
    Integer capaciteMax;
    @JsonProperty("prix")
    BigDecimal prix;
}