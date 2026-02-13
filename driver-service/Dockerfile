FROM eclipse-temurin:17-jre-alpine
VOLUME /tmp
COPY target/driver-service-1.0.0.jar app.jar
EXPOSE 8082
ENTRYPOINT ["java", "-jar", "/app.jar"]
