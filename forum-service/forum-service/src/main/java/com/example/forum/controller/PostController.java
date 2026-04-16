package com.example.forum.controller;

import com.example.forum.model.Post;
import com.example.forum.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    // Create
    @PostMapping
    public ResponseEntity<Post> createPost(@RequestBody Post post) {
        Post created = postService.createPost(post);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // Read all
    @GetMapping
    public ResponseEntity<List<Post>> getAllPosts() {
        return ResponseEntity.ok(postService.getAllPosts());
    }

    // Read one
    @GetMapping("/{id}")
    public ResponseEntity<Post> getPostById(@PathVariable Long id) {
        Post post = postService.getPostById(id);
        if (post == null) {
            return ResponseEntity.notFound().build();
        }
        // Incrémenter le compteur de vues à chaque consultation
        postService.incrementViewCount(id);
        return ResponseEntity.ok(post);
    }

    // Update
    @PutMapping("/{id}")
    public ResponseEntity<Post> updatePost(@PathVariable Long id, @RequestBody Post post) {
        Post updated = postService.updatePost(id, post);
        if (updated == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(updated);
    }

    // Delete
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(@PathVariable Long id) {
        boolean deleted = postService.deletePost(id);
        if (!deleted) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }

    // Endpoint pour upvote
    @PostMapping("/{id}/upvote")
    public ResponseEntity<Void> upvote(@PathVariable Long id) {
        postService.incrementUpvoteCount(id);
        return ResponseEntity.ok().build();
    }

    // Endpoint pour downvote
    @PostMapping("/{id}/downvote")
    public ResponseEntity<Void> downvote(@PathVariable Long id) {
        postService.incrementDownvoteCount(id);
        return ResponseEntity.ok().build();
    }

    // Endpoint pour ajouter un commentaire (incrémente commentCount)
    @PostMapping("/{id}/comment")
    public ResponseEntity<Void> addComment(@PathVariable Long id) {
        postService.incrementCommentCount(id);
        return ResponseEntity.ok().build();
    }
}