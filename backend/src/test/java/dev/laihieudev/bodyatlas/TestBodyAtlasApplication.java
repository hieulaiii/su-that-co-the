package dev.laihieudev.bodyatlas;

import org.springframework.boot.SpringApplication;

/**
 * Chạy app ở máy dev mà KHÔNG cần tự bật Postgres: Testcontainers dựng DB tạm.
 *
 * <p>Trong IDE: chạy hàm main của class này. Từ terminal: {@code mvn spring-boot:test-run}.
 */
public class TestBodyAtlasApplication {

    public static void main(String[] args) {
        SpringApplication.from(BodyAtlasApplication::main)
                .with(TestcontainersConfiguration.class)
                .run(args);
    }
}
