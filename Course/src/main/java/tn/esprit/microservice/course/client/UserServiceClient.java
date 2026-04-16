package tn.esprit.microservice.course.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import tn.esprit.microservice.course.dto.InstructorInfo;

@FeignClient(name = "USER-SERVICE")
public interface UserServiceClient {

    @GetMapping("/users/{keycloakId}")
    InstructorInfo getUserInfo(@PathVariable("keycloakId") String keycloakId);
}