package dev.laihieudev.bodyatlas.identity.web;

import static org.assertj.core.api.Assertions.assertThat;

import dev.laihieudev.bodyatlas.TestcontainersConfiguration;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/**
 * Luồng CSRF THẬT, đúng như trình duyệt + Angular làm: GET /api/auth/csrf → nhận cookie XSRF-TOKEN →
 * gửi lại giá trị đó trong header X-XSRF-TOKEN.
 *
 * <p>Vì sao tách riêng và cần {@code @DirtiesContext}? Post-processor {@code .with(csrf())} của spring-security-test
 * (dùng trong AuthApiIT, ContentApiIT) THAY repository CSRF của CsrfFilter bằng một repository giả lưu trong session,
 * và thay đổi đó dính vào Spring context được cache, dùng chung giữa các class test. Sau khi bất kỳ test nào gọi
 * {@code csrf()}, server trong test không còn đặt cookie XSRF-TOKEN nữa.
 *
 * <p>Thứ tự chạy các class test khác nhau giữa macOS và Linux, nên trên máy bạn test cũ xanh còn trên CI thì đỏ.
 * Class này luôn bắt đầu bằng một context sạch và KHÔNG gọi {@code csrf()}.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_CLASS)
class CsrfCookieFlowIT {

    private static final String LOGIN_BODY =
            "{\"email\":\"khong-ton-tai@example.com\",\"password\":\"mat-khau-bat-ky\"}";

    @Autowired
    MockMvcTester mvc;

    private Cookie fetchXsrfCookie() {
        var result = mvc.get().uri("/api/auth/csrf").exchange();
        assertThat(result).hasStatus(HttpStatus.NO_CONTENT);
        Cookie cookie = result.getResponse().getCookie("XSRF-TOKEN");
        assertThat(cookie).as("server phải đặt cookie XSRF-TOKEN").isNotNull();
        assertThat(cookie.isHttpOnly()).as("Angular phải đọc được cookie này").isFalse();
        return cookie;
    }

    @Test
    void cookieVàHeaderKhớpNhau_vượtQuaCsrf() {
        Cookie xsrf = fetchXsrfCookie();

        var result = mvc.post()
                .uri("/api/auth/login")
                .cookie(xsrf)
                .header("X-XSRF-TOKEN", xsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content(LOGIN_BODY)
                .exchange();

        // 401 = đã qua lớp CSRF, tới tận AuthService và bị từ chối vì sai tài khoản (không phải 403 CSRF)
        assertThat(result).hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void cóCookieNhưngThiếuHeader_bịChặn() {
        Cookie xsrf = fetchXsrfCookie();

        // Trang độc hại ở domain khác: trình duyệt TỰ gửi cookie, nhưng trang đó không đọc được cookie để làm header
        var result = mvc.post()
                .uri("/api/auth/login")
                .cookie(xsrf)
                .contentType(MediaType.APPLICATION_JSON)
                .content(LOGIN_BODY)
                .exchange();

        assertThat(result).hasStatus(HttpStatus.FORBIDDEN);
        assertThat(result).bodyJson().extractingPath("$.type").isEqualTo("/problems/csrf");
    }
}
