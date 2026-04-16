package com.example.forum.service;

import com.example.forum.model.Post;
import com.example.forum.model.PostStatus;
import com.example.forum.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;

    @Transactional
    public Post createPost(Post post) {
        // On s'assure que l'ID est null pour une création
        post.setId(null);
        return postRepository.save(post);
    }

    @Transactional(readOnly = true)
    public Post getPostById(Long id) {
        return postRepository.findById(id).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<Post> getAllPosts() {
        return postRepository.findAll();
    }

    @Transactional
    public Post updatePost(Long id, Post postDetails) {
        Post existingPost = postRepository.findById(id).orElse(null);
        if (existingPost == null) {
            return null;
        }
        // Mise à jour des champs autorisés
        existingPost.setTitle(postDetails.getTitle());
        existingPost.setContent(postDetails.getContent());
        existingPost.setCategory(postDetails.getCategory());
        existingPost.setTags(postDetails.getTags());
        existingPost.setStatus(postDetails.getStatus());
        // Ne pas modifier userId, counts, dates
        return postRepository.save(existingPost);
    }

    @Transactional
    public boolean deletePost(Long id) {
        if (postRepository.existsById(id)) {
            postRepository.deleteById(id);
            return true;
        }
        return false;
    }

    // Méthodes pour incrémenter les compteurs
    @Transactional
    public void incrementViewCount(Long id) {
        postRepository.findById(id).ifPresent(post -> {
            post.setViewCount(post.getViewCount() + 1);
        });
    }

    @Transactional
    public void incrementCommentCount(Long id) {
        postRepository.findById(id).ifPresent(post -> {
            post.setCommentCount(post.getCommentCount() + 1);
        });
    }

    @Transactional
    public void incrementUpvoteCount(Long id) {
        postRepository.findById(id).ifPresent(post -> {
            post.setUpvoteCount(post.getUpvoteCount() + 1);
        });
    }

    @Transactional
    public void incrementDownvoteCount(Long id) {
        postRepository.findById(id).ifPresent(post -> {
            post.setDownvoteCount(post.getDownvoteCount() + 1);
        });
    }
}