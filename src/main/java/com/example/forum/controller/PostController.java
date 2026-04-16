package com.example.forum.controller;

import com.example.forum.dto.PostResponse;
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
    public ResponseEntity<PostResponse> createPost(@RequestBody Post post) {
        PostResponse created = postService.createPost(post);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // Read all
    @GetMapping
    public ResponseEntity<List<PostResponse>> getAllPosts() {
        return ResponseEntity.ok(postService.getAllPosts());
    }

    // Read one
    @GetMapping("/{id}")
    public ResponseEntity<PostResponse> getPostById(@PathVariable Long id) {
        PostResponse post = postService.getPostById(id);
        if (post == null) {
            return ResponseEntity.notFound().build();
        }
        postService.incrementViewCount(id);
        return ResponseEntity.ok(post);
    }

    // Update
    @PutMapping("/{id}")
    public ResponseEntity<PostResponse> updatePost(@PathVariable Long id, @RequestBody Post post) {
        PostResponse updated = postService.updatePost(id, post);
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

    // Upvote
    @PostMapping("/{id}/upvote")
    public ResponseEntity<Void> upvote(@PathVariable Long id) {
        postService.incrementUpvoteCount(id);
        return ResponseEntity.ok().build();
    }

    // Downvote
    @PostMapping("/{id}/downvote")
    public ResponseEntity<Void> downvote(@PathVariable Long id) {
        postService.incrementDownvoteCount(id);
        return ResponseEntity.ok().build();
    }

    // Increment comment count
    @PostMapping("/{id}/comment")
    public ResponseEntity<Void> addComment(@PathVariable Long id) {
        postService.incrementCommentCount(id);
        return ResponseEntity.ok().build();
    }
}
