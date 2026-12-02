FROM maven:3.9.7-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Copy the parent pom
COPY pom.xml .

# Copy all modules to build the reactor
COPY book-catalog-service/ book-catalog-service/
COPY member-service/ member-service/
COPY loan-service/ loan-service/
COPY fine-service/ fine-service/
COPY notification-service/ notification-service/
COPY api-gateway/ api-gateway/

# Build the api-gateway
RUN mvn clean package -pl api-gateway -am -DskipTests

# Run stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/api-gateway/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
