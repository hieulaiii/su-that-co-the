package dev.laihieudev.bodyatlas.shared.web;

import static org.assertj.core.api.Assertions.assertThat;

import dev.laihieudev.bodyatlas.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/**
 * Kiểm tra CORS: chỉ domain FE đã cấu hình mới gọi được backend từ trình duyệt.
 *
 * <p>Trình duyệt gửi header {@code Origin} cho mọi request khác domain; ta giả lập điều đó ở đây.
 */
@SpringBootTest(properties = "app.cors.allowed-origins=https://fe.example")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class CorsIT {

    @Autowired
    MockMvcTester mvc;

    @Test
    void allowsConfiguredOrigin() {
        assertThat(mvc.get().uri("/actuator/health").header(HttpHeaders.ORIGIN, "https://fe.example"))
                .hasStatusOk()
                .headers()
                .hasValue(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "https://fe.example");
    }

    @Test
    void rejectsUnknownOrigin() {
        assertThat(mvc.get().uri("/actuator/health").header(HttpHeaders.ORIGIN, "https://evil.example"))
                .hasStatus(HttpStatus.FORBIDDEN);
    }
}
