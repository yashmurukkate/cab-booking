FROM eclipse-temurin:17-jre-alpine
VOLUME /tmp
COPY target/routing-service-1.0.0.jar app.jar
EXPOSE 8084
ENTRYPOINT ["java", "-jar", "/app.jar"]
