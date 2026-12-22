package dev.laihieudev.bodyatlas.identity.auth;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Cấu hình đăng nhập, đọc từ {@code app.auth.*} trong application.yml.
 *
 * @param jwtSecret    khoá ký JWT (HMAC-SHA256), tối thiểu 32 byte. Production: biến môi trường JWT_SECRET.
 * @param tokenTtl     thời hạn phiên đăng nhập (token và cookie hết hạn cùng lúc)
 * @param cookieSecure gắn cờ Secure (chỉ gửi qua HTTPS). Chỉ tắt khi chạy docker compose bằng http://localhost
 */
@ConfigurationProperties("app.auth")
public record AuthProperties(String jwtSecret, Duration tokenTtl, boolean cookieSecure) {}
