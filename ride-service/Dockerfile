FROM eclipse-temurin:17-jre-alpine
VOLUME /tmp
COPY target/ride-service-1.0.0.jar app.jar
EXPOSE 8083
ENTRYPOINT ["java", "-jar", "/app.jar"]
