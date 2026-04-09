# --- Build stage ---
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /workspace

RUN apk add --no-cache maven

COPY pom.xml .
COPY src src

RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q package -DskipTests

# --- Runtime stage ---
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S wallet && adduser -S wallet -G wallet

COPY --from=build /workspace/target/*.jar app.jar

USER wallet

EXPOSE 5000

ENTRYPOINT ["java", "-jar", "app.jar"]
