FROM eclipse-temurin:17-jre-alpine
VOLUME /tmp
COPY target/billing-service-1.0.0.jar app.jar
EXPOSE 8085
ENTRYPOINT ["java", "-jar", "/app.jar"]
