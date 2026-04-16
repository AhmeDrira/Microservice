package org.example.marcketplace.entities;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int quantity;
    private double price;

    // ✅ Évite la récursion
    @JsonBackReference
    @ManyToOne
    private Orders order;

    // ✅ Évite la récursion
    @JsonIgnore
    @ManyToOne
    private Product product;
}