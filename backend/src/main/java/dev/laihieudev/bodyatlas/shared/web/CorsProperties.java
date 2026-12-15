package dev.laihieudev.bodyatlas.shared.web;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Cấu hình CORS, đọc từ {@code app.cors.*} trong application.yml (giá trị lấy từ biến môi trường
 * {@code CORS_ALLOWED_ORIGINS}, nhiều domain cách nhau bằng dấu phẩy).
 *
 * <p>Dùng {@code record} + {@code @ConfigurationProperties} thay cho nhiều {@code @Value}: cấu hình
 * có kiểu rõ ràng, bất biến, gom một chỗ, IDE gợi ý được.
 */
@ConfigurationProperties("app.cors")
public record CorsProperties(List<String> allowedOrigins) {

    /** Compact constructor: chuẩn hoá về danh sách bất biến, không bao giờ null. */
    public CorsProperties {
        allowedOrigins = allowedOrigins == null ? List.of() : List.copyOf(allowedOrigins);
    }
}
