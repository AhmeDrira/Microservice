package org.example.marcketplace.feign;

import org.example.marcketplace.entities.PostDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "forum-service", url = "http://localhost:8081")
public interface ForumClient {

    @GetMapping("/posts/product/{productId}")
    List<PostDTO> getPostsByProduct(@PathVariable("productId") Long productId);
}