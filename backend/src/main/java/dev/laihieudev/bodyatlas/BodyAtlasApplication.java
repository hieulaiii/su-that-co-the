package dev.laihieudev.bodyatlas;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Điểm khởi động.
 *
 * <p>Mỗi package con trực tiếp của {@code dev.laihieudev.bodyatlas} (topic, lesson, auth, quiz,
 * review...) là một <b>application module</b> theo Spring Modulith. Module khác chỉ được dùng các
 * class public ở package gốc của module đó; package con (ví dụ {@code lesson.internal}) là nội bộ.
 * Quy tắc này được kiểm tra tự động bởi {@code ModularityTest}.
 */
@SpringBootApplication
@ConfigurationPropertiesScan // tự đăng ký các record @ConfigurationProperties (ví dụ CorsProperties)
public class BodyAtlasApplication {

    public static void main(String[] args) {
        SpringApplication.run(BodyAtlasApplication.class, args);
    }
}
