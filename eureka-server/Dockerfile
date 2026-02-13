FROM eclipse-temurin:17-jre-alpine
VOLUME /tmp
COPY target/eureka-server-1.0.0.jar app.jar
EXPOSE 8761
ENTRYPOINT ["java", "-jar", "/app.jar"]
