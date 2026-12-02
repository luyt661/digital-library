# Backend Architecture: Library Management System

This document outlines the architecture, technologies, and services of the `library-api` backend system. This is a microservices-based application built using the Spring ecosystem.

## 1. Technology Stack
- **Language**: Java 21
- **Framework**: Spring Boot 3.3.0 & Spring Cloud 2023.0.2
- **Databases**: PostgreSQL 16 (Database-per-service pattern)
- **Authentication**: JWT (Stateless, shared secret across services) & Google OAuth2 (Member service)
- **API Gateway**: Spring Cloud Gateway
- **Resilience**: Resilience4j (Circuit Breaker & Time Limiter)
- **Mapping & Boilerplate**: MapStruct 1.5.5, Lombok
- **Documentation**: OpenAPI / Swagger UI (Aggregated at Gateway)
- **Containerization**: Docker & Docker Compose
- **Observability**: Prometheus endpoints & Zipkin Tracing (configured in Gateway)

## 2. Microservices Overview
The system is divided into 6 main components running in isolated Docker containers communicating over a shared Docker bridge network (`library-network`).

### 1. API Gateway (`api-gateway`)
- **Port**: `8080`
- **Responsibility**: Serves as the single entry point for all client requests.
- **Features**: 
  - Routes traffic to the correct downstream service based on URL prefixes (e.g., `/api/books/**` -> `book-catalog-service`).
  - Handles global CORS configuration.
  - Implements Resilience4j circuit breakers to prevent cascading failures if a downstream service goes down.
  - Aggregates Swagger API documentation from all microservices.

### 2. Book Catalog Service (`book-catalog-service`)
- **Port**: `8081`
- **Database**: `book_catalog_db` (PostgreSQL 5433)
- **Responsibility**: Manages the library's physical and digital inventory.
- **Endpoints**: `/api/books/**`, `/api/bookcopies/**`, `/api/authors/**`, `/api/categories/**`, `/api/publishers/**`

### 3. Member Service (`member-service`)
- **Port**: `8082`
- **Database**: `member_db` (PostgreSQL 5434)
- **Responsibility**: Handles user accounts, roles (Admin/Member), and authentication.
- **Features**: 
  - Google OAuth integration (`GOOGLE_CLIENT_ID`).
  - Issues JWT tokens using a shared `JWT_SECRET`.
  - Manages avatar file uploads (`AVATAR_UPLOAD_DIR`).
- **Endpoints**: `/api/auth/**`, `/api/admin/members/**`, `/api/members/**`

### 4. Loan Service (`loan-service`)
- **Port**: `8083`
- **Database**: `loan_db` (PostgreSQL 5435)
- **Responsibility**: Manages borrowing transactions, book reservations, and returns.
- **Dependencies**: Performs synchronous HTTP calls to `member-service` and `book-catalog-service` to verify user eligibility and book availability.
- **Endpoints**: `/api/loans/**`

### 5. Fine Service (`fine-service`)
- **Port**: `8084`
- **Database**: `fine_db` (PostgreSQL 5436)
- **Responsibility**: Manages financial penalties for overdue books and configurable fine policies.
- **Endpoints**: `/api/fines/**`, `/api/admin/fine-policies/**`

### 6. Notification Service (`notification-service`)
- **Port**: `8085`
- **Database**: `notification_db` (PostgreSQL 5437)
- **Responsibility**: Manages notification history and user notification preferences.
- **Endpoints**: `/api/notifications/**`, `/api/members/{memberId}/preferences/**`

## 3. Communication Patterns
1. **Client-to-Service**: All frontend requests hit the `api-gateway` which proxies them to the internal microservices via Docker DNS (e.g., `http://book-catalog-service:8081`).
2. **Service-to-Service**: Services communicate synchronously via HTTP REST calls (e.g., `Loan Service` making calls to `Member Service` and `Book Catalog Service` via internal URLs).
3. **Database Architecture**: strict Database-Per-Service pattern. Each service has its own isolated PostgreSQL container and database instance, preventing tight coupling at the data layer.

## 4. Security & Authentication
- **OAuth & JWT**: When a user logs in via Google, the `member-service` verifies the identity and issues a JWT signed with `JWT_SECRET`.
- **Stateless Validation**: Because all services share the `JWT_SECRET` via environment variables in `docker-compose.yml`, any service can decode and validate the JWT locally without needing to call the `member-service` again.
- **Gateway**: The Gateway does not appear to perform central authentication filtering (based on its `application.yml`), implying each microservice is responsible for securing its own endpoints using Spring Security.

## 5. Deployment
The entire stack is orchestrated using `docker-compose.yml`. Each service uses a `Dockerfile` located in its respective module directory. Database data is persisted using Docker named volumes (e.g., `book_catalog_data`).
