package dev.laihieudev.bodyatlas.shared.web;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * CORS cho API của ứng dụng ({@code /api/**}).
 *
 * <p>Vì sao cần? Trên production, FE ở {@code bodyatlas.<tài-khoản>.workers.dev} gọi BE ở
 * {@code bodyatlas-api.onrender.com} — khác domain. Trình duyệt chặn request khác domain trừ khi
 * BE trả header {@code Access-Control-Allow-Origin} đúng domain FE.
 *
 * <p>Lưu ý: endpoint Actuator ({@code /actuator/**}) KHÔNG đi qua cấu hình này mà dùng
 * {@code management.endpoints.web.cors.*} trong application.yml.
 */
@Configuration(proxyBeanMethods = false)
class WebCorsConfig implements WebMvcConfigurer {

    private final CorsProperties cors;

    WebCorsConfig(CorsProperties cors) {
        this.cors = cors;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(cors.allowedOrigins().toArray(String[]::new))
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .maxAge(3600);
    }
}
