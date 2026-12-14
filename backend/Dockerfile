# Image chạy được cả local (docker compose) lẫn trên Render.

# --- Tầng 1: build jar ---
FROM maven:3-eclipse-temurin-21 AS build
WORKDIR /app
# Tải dependency trước, tách khỏi source → sửa code không phải tải lại dependency (Docker cache)
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q -DskipTests package

# --- Tầng 2: chỉ JRE + jar, chạy bằng user không phải root ---
FROM eclipse-temurin:21-jre
RUN groupadd --system app && useradd --system --gid app --no-create-home app
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
USER app

# Gói Free của Render: 512 MB RAM, 0.1 CPU.
# - Xmx300m: chừa RAM cho metaspace, thread stack, buffer.
# - SerialGC: GC đơn luồng, ít tốn RAM/CPU nhất, hợp với máy 1 lõi yếu.
# - TieredStopAtLevel=1: JIT nhẹ → khởi động nhanh hơn (đổi lại hiệu năng đỉnh thấp hơn).
ENV JAVA_TOOL_OPTIONS="-Xmx300m -XX:+UseSerialGC -XX:TieredStopAtLevel=1"

# Cổng thật đọc từ biến PORT (xem application.yml), 8080 là mặc định
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
