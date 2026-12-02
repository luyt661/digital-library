# Stage 1: Build
FROM maven:3.9.7-eclipse-temurin-21 AS build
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

# Build the specific module
RUN mvn clean package -pl notification-service -am -DskipTests

# Stage 2: Run
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copy the built jar from the build stage
COPY --from=build /app/notification-service/target/notification-service-1.0.0-SNAPSHOT.jar app.jar

EXPOSE 8080
# Use spring boot devtools for optional hot reload if run with specific profiles, otherwise normal start
ENTRYPOINT ["java", "-jar", "app.jar"]
