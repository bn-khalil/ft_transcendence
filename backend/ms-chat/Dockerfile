FROM eclipse-temurin:25-jdk-alpine AS dependencies
RUN apk add --no-cache maven
WORKDIR /build
COPY pom.xml .
RUN mvn dependency:go-offline

FROM dependencies AS builder
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:25-jre-alpine AS runtime
RUN addgroup -S app && adduser -S -G app app
WORKDIR /app
COPY --from=builder --chown=app:app  /build/target/*.jar app.jar
USER app
ENTRYPOINT ["java", "-jar", "app.jar"]
