package org.example.marcketplace.entities;

import lombok.Data;

@Data
public class PostDTO {
    private Long id;
    private String title;
    private String content;
    private String category; // optionnel
}