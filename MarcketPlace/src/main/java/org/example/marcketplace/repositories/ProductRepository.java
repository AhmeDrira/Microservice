package org.example.marcketplace.repositories;

import org.example.marcketplace.entities.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {}
