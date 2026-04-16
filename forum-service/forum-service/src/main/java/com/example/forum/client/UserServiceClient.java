package com.example.forum.client;

import com.example.forum.dto.UserInfo;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "USER-SERVICE")
public interface UserServiceClient {

    @GetMapping("/users/{keycloakId}")
    UserInfo getUserInfo(@PathVariable("keycloakId") String keycloakId);
}
