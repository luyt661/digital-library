# Library System Microservices

Monorepo for the Library System built with Spring Boot 3.3.x, Java 21, Maven, PostgreSQL.

## Services
- Book Catalog Service (Port 8081)
- Member Service (Port 8082)
- Loan Service (Port 8083)
- Fine Service (Port 8084)
- Notification Service (Port 8085)

## How to run
1. Start DB: `docker-compose up -d postgres`
2. Build all: `mvn clean install`
3. Run each service individually via IDE or `mvn spring-boot:run`.
