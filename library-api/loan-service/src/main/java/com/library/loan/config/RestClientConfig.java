package com.library.loan.config;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

import org.springframework.http.client.ClientHttpRequestInterceptor;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Configuration
public class RestClientConfig {

    @Value("${app.services.member.url}")
    private String memberServiceUrl;

    @Value("${app.services.catalog.url}")
    private String catalogServiceUrl;

    @Value("${app.services.fine.url}")
    private String fineServiceUrl;

    @Value("${app.services.notification.url:http://notification-service:8085}")
    private String notificationServiceUrl;

    private ClientHttpRequestInterceptor bearerTokenInterceptor() {
        return (request, body, execution) -> {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                String authHeader = attributes.getRequest().getHeader("Authorization");
                System.out.println("Interceptor running for " + request.getURI() + ". AuthHeader: " + (authHeader != null ? "Present" : "Null"));
                if (authHeader != null) {
                    request.getHeaders().add("Authorization", authHeader);
                }
            } else {
                System.out.println("Interceptor running for " + request.getURI() + ". Attributes: Null");
            }
            return execution.execute(request, body);
        };
    }

    @Bean
    public RestClient memberRestClient() {
        return RestClient.builder()
                .baseUrl(memberServiceUrl)
                .requestInterceptor(bearerTokenInterceptor())
                .build();
    }

    @Bean
    public RestClient catalogRestClient() {
        return RestClient.builder()
                .baseUrl(catalogServiceUrl)
                .requestInterceptor(bearerTokenInterceptor())
                .build();
    }

    @Bean
    public RestClient fineRestClient() {
        return RestClient.builder()
                .baseUrl(fineServiceUrl)
                .requestInterceptor(bearerTokenInterceptor())
                .build();
    }

    @Bean
    public RestClient notificationRestClient() {
        return RestClient.builder()
                .baseUrl(notificationServiceUrl)
                .requestInterceptor(bearerTokenInterceptor())
                .build();
    }
}
