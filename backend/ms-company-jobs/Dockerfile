FROM eclipse-temurin:25-jdk-alpine AS dependencies

RUN apk add --no-cache maven

WORKDIR /build

COPY pom.xml .

RUN mvn dependency:go-offline

FROM dependencies AS builder

# Ensure Maven is available in the builder stage
RUN apk add --no-cache maven

COPY src ./src

RUN mvn clean package -DskipTests


FROM eclipse-temurin:25-jre-alpine AS runtime

WORKDIR /app

COPY --from=builder /build/target/*.jar app.jar

ENTRYPOINT ["java", "-jar", "app.jar"]
