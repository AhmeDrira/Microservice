package com.example.forum.service;

import com.example.forum.client.UserServiceClient;
import com.example.forum.dto.PostResponse;
import com.example.forum.dto.UserInfo;
import com.example.forum.model.Post;
import com.example.forum.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserServiceClient userServiceClient;

    private PostResponse toResponse(Post post) {
        UserInfo author = null;

        if (post.getKeycloakId() != null && !post.getKeycloakId().isEmpty()) {
            try {
                author = userServiceClient.getUserInfo(post.getKeycloakId());
            } catch (Exception e) {
                System.err.println("Auteur non trouve pour l'ID : " + post.getKeycloakId());
            }
        }

        String firstName = (author != null) ? author.getFirstName() : "Inconnu";
        String lastName = (author != null) ? author.getLastName() : "";
        String email = (author != null) ? author.getEmail() : "";

        PostResponse.PostResponseBuilder builder = PostResponse.builder()
                .id(post.getId())
                .title(post.getTitle())
                .content(post.getContent())
                .keycloakId(post.getKeycloakId())
                .status(post.getStatus())
                .category(post.getCategory())
                .tags(post.getTags())
                .viewCount(post.getViewCount())
                .commentCount(post.getCommentCount())
                .upvoteCount(post.getUpvoteCount())
                .downvoteCount(post.getDownvoteCount())
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .authorFirstName(firstName)
                .authorLastName(lastName)
                .authorEmail(email);

        return builder.build();
    }

    @Transactional
    public PostResponse createPost(Post post) {
        post.setId(null);
        Post saved = postRepository.save(post);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PostResponse getPostById(Long id) {
        Post post = postRepository.findById(id).orElse(null);
        if (post == null) return null;
        return toResponse(post);
    }

    @Transactional(readOnly = true)
    public List<PostResponse> getAllPosts() {
        return postRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PostResponse updatePost(Long id, Post postDetails) {
        Post existingPost = postRepository.findById(id).orElse(null);
        if (existingPost == null) return null;
        existingPost.setTitle(postDetails.getTitle());
        existingPost.setContent(postDetails.getContent());
        existingPost.setCategory(postDetails.getCategory());
        existingPost.setTags(postDetails.getTags());
        existingPost.setStatus(postDetails.getStatus());
        return toResponse(postRepository.save(existingPost));
    }

    @Transactional
    public boolean deletePost(Long id) {
        if (postRepository.existsById(id)) {
            postRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Transactional
    public void incrementViewCount(Long id) {
        postRepository.findById(id).ifPresent(post -> post.setViewCount(post.getViewCount() + 1));
    }

    @Transactional
    public void incrementCommentCount(Long id) {
        postRepository.findById(id).ifPresent(post -> post.setCommentCount(post.getCommentCount() + 1));
    }

    @Transactional
    public void incrementUpvoteCount(Long id) {
        postRepository.findById(id).ifPresent(post -> post.setUpvoteCount(post.getUpvoteCount() + 1));
    }

    @Transactional
    public void incrementDownvoteCount(Long id) {
        postRepository.findById(id).ifPresent(post -> post.setDownvoteCount(post.getDownvoteCount() + 1));
    }
}
