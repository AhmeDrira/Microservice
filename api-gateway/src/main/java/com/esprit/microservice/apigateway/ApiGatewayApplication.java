package com.esprit.microservice.apigateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;

@EnableDiscoveryClient
@SpringBootApplication
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }

    @Bean
    public RouteLocator gatewayRoutes(RouteLocatorBuilder builder){

        return builder.routes()
                .route("Quiz", r -> r.path("/quizzes/**")
                        .uri("lb://quiz-service"))


                .route("Answer", r -> r.path("/answers/**")
                        .uri("lb://quiz-service"))

                .route("Question", r -> r.path("/questions/**")
                        .uri("lb://quiz-service"))


                .route("Event", r -> r.path("/events/**")
                        .uri("lb://EventService"))

                .route("Forum", r -> r.path("/posts/**")
                        .uri("lb://forum-service"))


                .route("MarcketPlace", r -> r.path("/order-items/**")
                        .uri("lb://MarcketPlace"))

                .route("MarcketPlace", r -> r.path("/orders/**")
                        .uri("lb://MarcketPlace"))

                .route("MarcketPlace", r -> r.path("/products/**")
                        .uri("lb://MarcketPlace"))

                .route("Course", r -> r.path("/courses/**")
                        .uri("lb://course-service"))
                .route("Notification", r -> r.path("/api/notifications/**")
                        .uri("lb://notification-service"))




                .route("job-s", r -> r.path("/jobs/**")
                        .uri("lb://JOB-SERVICE"))
                .build();
    }


}
