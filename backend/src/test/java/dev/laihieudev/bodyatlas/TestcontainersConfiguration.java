package dev.laihieudev.bodyatlas;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

/**
 * PostgreSQL thật chạy trong Docker cho test.
 *
 * <p>{@code @ServiceConnection}: Spring Boot tự đọc URL/user/password từ container và cấu hình
 * DataSource — không cần {@code @DynamicPropertySource} như cách cũ.
 *
 * <p>Dùng chung một container cho mọi test import class này (Spring cache context) → nhanh hơn.
 */
@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {

    /** Cùng major version với docker-compose.yml để test sát môi trường thật. */
    static final DockerImageName POSTGRES_IMAGE = DockerImageName.parse("postgres:17-alpine");

    @Bean
    @ServiceConnection
    PostgreSQLContainer postgresContainer() {
        return new PostgreSQLContainer(POSTGRES_IMAGE);
    }
}
