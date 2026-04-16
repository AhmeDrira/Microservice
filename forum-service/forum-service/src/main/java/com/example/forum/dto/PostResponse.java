package com.example.forum.dto;

import com.example.forum.model.PostStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostResponse {

    private Long id;
    private String title;
    private String content;
    private String keycloakId;
    private PostStatus status;
    private String category;
    private String tags;
    private Long viewCount;
    private Long commentCount;
    private Long upvoteCount;
    private Long downvoteCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Infos auteur récupérées via User Service (OpenFeign)
    private String authorFirstName;
    private String authorLastName;
    private String authorEmail;
}
