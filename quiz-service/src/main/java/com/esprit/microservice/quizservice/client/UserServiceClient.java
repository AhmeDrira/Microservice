package com.esprit.microservice.quizservice.client;

import com.esprit.microservice.quizservice.dto.UserProfileDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "USER-SERVICE")
public interface UserServiceClient {

    @GetMapping("/users")
    List<UserProfileDto> getUsersByRole(@RequestParam("role") String role);
}
