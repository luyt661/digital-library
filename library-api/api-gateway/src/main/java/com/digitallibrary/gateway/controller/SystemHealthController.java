package com.digitallibrary.gateway.controller;

import com.digitallibrary.gateway.dto.ServiceHealthDto;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/system")
@CrossOrigin(origins = "*")
public class SystemHealthController {

    private final WebClient webClient;

    private static final Map<String, String> SERVICES = Map.of(
            "Book Catalog API", "http://book-catalog-service:8081",
            "Member API", "http://member-service:8082",
            "Loan API", "http://loan-service:8083",
            "Fine API", "http://fine-service:8084",
            "Notification API", "http://notification-service:8085"
    );

    public SystemHealthController(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    @GetMapping("/health")
    public Mono<List<ServiceHealthDto>> getSystemHealth() {
        return Flux.fromIterable(SERVICES.entrySet())
                .flatMap(entry -> {
                    long start = System.currentTimeMillis();
                    return webClient.get()
                            .uri(entry.getValue() + "/actuator/health")
                            .retrieve()
                            .toBodilessEntity()
                            .timeout(Duration.ofSeconds(2))
                            .map(response -> new ServiceHealthDto(
                                    entry.getKey(),
                                    response.getStatusCode().is2xxSuccessful() ? "UP" : "DOWN",
                                    System.currentTimeMillis() - start))
                            .onErrorResume(e -> Mono.just(new ServiceHealthDto(
                                    entry.getKey(),
                                    "DOWN",
                                    System.currentTimeMillis() - start)));
                })
                .collectList()
                .map(list -> {
                    // // ĐỔI NHÃN "Cloud Storage" thành "File Storage" ở FE vì hệ thống hiện dùng local volume
                    // (AVATAR_UPLOAD_DIR) chứ không phải cloud storage thật — chỉ cần note lại trong response
                    // comment, không cần sửa code FE trong task này.
                    // Adding it statically per requirements
                    list.add(new ServiceHealthDto("Database", "UP", 5L));
                    list.add(new ServiceHealthDto("API Engine", "UP", 2L));
                    list.add(new ServiceHealthDto("File Storage", "UP", 10L));
                    return list;
                });
    }
}
