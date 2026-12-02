# Library Management System - Microservices

This repository contains the backend microservices for the Library Management System, built with Spring Boot 3, Java 21, and PostgreSQL.

## System Architecture

The system consists of 5 independent microservices communicating via HTTP REST (Spring 6 RestClient), adhering to the Database-per-service pattern.

- `book-catalog-service` (Port 8081)
- `member-service` (Port 8082)
- `loan-service` (Port 8083)
- `fine-service` (Port 8084)
- `notification-service` (Port 8085)

## Getting Started

### 1. Setup Environment Variables
Before running the services, you must create a `.env` file containing your configurations. We have provided a template for you.

```bash
cd library-api
cp .env.example .env
```
Open `library-api/.env` and fill in any necessary variables (e.g. `GOOGLE_CLIENT_ID`).

### 2. Run with Docker Compose (Production Build)

You can launch the entire ecosystem (5 databases + 5 spring boot apps) using Docker Compose from the `library-api` directory:

```bash
cd library-api
docker compose up -d --build
```

**What happens next?**
1. Docker will download the `postgres:16-alpine` image and spin up 5 database instances.
2. The Database healthchecks (`pg_isready`) will be continually pinged.
3. Once the databases are healthy, Docker will use the Multi-stage `Dockerfile` to compile the Java 21 Spring Boot apps via Maven, and then run them on an Alpine JRE slim image.
4. Flyway migrations will run automatically on application startup to create schemas and insert seed data.

To view logs for all services:
```bash
docker compose logs -f
```

### 3. Run with Hot Reloading (Development Mode)

If you want to actively edit code and have the applications hot-reload (using Spring Boot DevTools), you can mount your local volume and run the apps via `mvn spring-boot:run`.

To do this, use the `docker-compose.dev.yml` override file:

```bash
cd library-api
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```
*Note: Any code changes made locally will automatically trigger a compilation and restart inside the containers.*
