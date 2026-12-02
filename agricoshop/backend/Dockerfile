# Back-end do AgricoShop (Java 21 + driver do PostgreSQL)
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
ADD https://repo1.maven.org/maven2/org/postgresql/postgresql/42.7.3/postgresql-42.7.3.jar lib/postgresql.jar
COPY Servidor.java .
RUN javac -cp "lib/*" Servidor.java

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/*.class ./
COPY --from=build /app/lib ./lib
EXPOSE 8080
CMD ["java", "-cp", ".:lib/*", "Servidor"]