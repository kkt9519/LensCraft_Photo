# Stage 1: Build Spring Boot executable JAR with Java 21 & Maven
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app

COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -DskipTests clean package

# Stage 2: Minimal Java 21 JRE runtime for Vercel Container Service
FROM eclipse-temurin:21-jre
WORKDIR /app

RUN mkdir -p /tmp/lenscraft-uploads

COPY --from=build /app/target/lenscraft-backend-1.0.0.jar /app/app.jar

ENV PORT=80
ENV FILE_UPLOAD_DIR=/tmp/lenscraft-uploads
EXPOSE 80

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-Djava.security.egd=file:/dev/./urandom", "-jar", "/app/app.jar"]
