package dev.laihieudev.bodyatlas.shared;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Inject {@link Clock} thay vì gọi {@code Instant.now()} trực tiếp: test có thể "tua giờ"
 * (ví dụ kiểm tra khoá đăng nhập hết hạn sau 15 phút) mà không phải chờ thật.
 */
@Configuration(proxyBeanMethods = false)
public class ClockConfig {

    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
