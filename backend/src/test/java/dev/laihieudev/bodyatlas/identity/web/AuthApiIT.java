package dev.laihieudev.bodyatlas.identity.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

import dev.laihieudev.bodyatlas.TestcontainersConfiguration;
import dev.laihieudev.bodyatlas.identity.auth.AuthCookies;
import jakarta.servlet.http.Cookie;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/**
 * Luồng tài khoản đầu-cuối: app thật + PostgreSQL thật. Mỗi test dùng email ngẫu nhiên vì các test dùng chung DB.
 * {@code .with(csrf())} giả lập token CSRF mà trình duyệt thật sẽ gửi qua header X-XSRF-TOKEN.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class AuthApiIT {

    private static final String PASSWORD = "mat-khau-du-dai-123";

    @Autowired
    MockMvcTester mvc;

    private static String randomEmail() {
        return "user-" + UUID.randomUUID() + "@example.com";
    }

    private MvcTestResult register(String email, String password) {
        return mvc.post()
                .uri("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"%s\",\"displayName\":\"Người học\"}"
                        .formatted(email, password))
                .exchange();
    }

    private MvcTestResult login(String email, String password) {
        return mvc.post()
                .uri("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password))
                .exchange();
    }

    /** Một response có thể có nhiều Set-Cookie (phiên + XSRF-TOKEN) → lấy đúng header của cookie phiên. */
    private static String sessionSetCookie(MvcTestResult result) {
        return result.getResponse().getHeaders(HttpHeaders.SET_COOKIE).stream()
                .filter(h -> h.startsWith(AuthCookies.NAME + "="))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Không có Set-Cookie cho " + AuthCookies.NAME));
    }

    private static Cookie sessionCookie(MvcTestResult result) {
        Cookie cookie = result.getResponse().getCookie(AuthCookies.NAME);
        assertThat(cookie).as("phải có cookie phiên đăng nhập").isNotNull();
        return cookie;
    }

    @Test
    void đăngKý_tạoTàiKhoản_vàĐặtCookieHttpOnly() {
        String email = randomEmail();
        var result = register(email.toUpperCase(), PASSWORD);

        assertThat(result).hasStatus(HttpStatus.CREATED);
        assertThat(result).bodyJson().extractingPath("$.email").isEqualTo(email); // đã chuẩn hoá chữ thường
        assertThat(result).bodyJson().extractingPath("$.roles").asArray().containsExactly("USER");
        assertThat(result).bodyJson().doesNotHavePath("$.passwordHash");
        assertThat(sessionSetCookie(result)).contains("HttpOnly", "SameSite=Lax", "Path=/api", "Secure");
    }

    @Test
    void đăngKýTrùngEmail_trả409() {
        String email = randomEmail();
        register(email, PASSWORD);

        assertThat(register(email, PASSWORD)).hasStatus(HttpStatus.CONFLICT);
    }

    @Test
    void mậtKhẩuQuáNgắn_trả400() {
        assertThat(register(randomEmail(), "ngan")).hasStatus(HttpStatus.BAD_REQUEST);
    }

    @Test
    void đăngNhậpĐúng_rồiGọiMe_bằngCookie() {
        String email = randomEmail();
        register(email, PASSWORD);

        var loginResult = login(email, PASSWORD);
        assertThat(loginResult).hasStatusOk();

        var me = mvc.get().uri("/api/me").cookie(sessionCookie(loginResult)).exchange();
        assertThat(me).hasStatusOk();
        assertThat(me).bodyJson().extractingPath("$.email").isEqualTo(email);
    }

    @Test
    void saiMậtKhẩu_trả401_khôngTiếtLộEmailCóTồnTạiHayKhông() {
        String email = randomEmail();
        register(email, PASSWORD);

        var wrongPassword = login(email, "sai-mat-khau-roi");
        var unknownEmail = login(randomEmail(), PASSWORD);

        assertThat(wrongPassword).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(unknownEmail).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(wrongPassword).bodyJson().extractingPath("$.detail").isEqualTo("Email hoặc mật khẩu không đúng.");
        assertThat(unknownEmail).bodyJson().extractingPath("$.detail").isEqualTo("Email hoặc mật khẩu không đúng.");
    }

    @Test
    void sai5Lần_lầnThứ6BịKhoá429() {
        String email = randomEmail();
        register(email, PASSWORD);
        for (int i = 0; i < 5; i++) {
            login(email, "sai-mat-khau-roi");
        }

        var blocked = login(email, PASSWORD); // đúng mật khẩu cũng bị chặn trong thời gian khoá

        assertThat(blocked).hasStatus(HttpStatus.TOO_MANY_REQUESTS);
        assertThat(blocked.getResponse().getHeader(HttpHeaders.RETRY_AFTER)).isNotBlank();
    }

    @Test
    void meKhiChưaĐăngNhập_trả401ProblemDetail() {
        var result = mvc.get().uri("/api/me").exchange();

        assertThat(result).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(result).bodyJson().extractingPath("$.type").isEqualTo("/problems/unauthenticated");
    }

    @Test
    void postThiếuCsrf_bịChặn403() {
        var result = mvc.post()
                .uri("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"a@b.vn\",\"password\":\"x\"}")
                .exchange();

        assertThat(result).hasStatus(HttpStatus.FORBIDDEN);
        assertThat(result).bodyJson().extractingPath("$.type").isEqualTo("/problems/csrf");
    }

    @Test
    void cookieHỏng_trangCôngKhaiVẫnXemĐược_vàCookieBịXoá() {
        var result = mvc.get()
                .uri("/api/catalog")
                .cookie(new Cookie(AuthCookies.NAME, "khong-phai-jwt"))
                .exchange();

        assertThat(result).hasStatusOk();
        assertThat(sessionSetCookie(result)).contains("Max-Age=0");
    }

    @Test
    void đăngXuất_xoáCookie() {
        var result = mvc.post().uri("/api/auth/logout").with(csrf()).exchange();

        assertThat(result).hasStatus(HttpStatus.NO_CONTENT);
        assertThat(sessionSetCookie(result)).contains("Max-Age=0");
    }

    @Test
    void lấyCsrf_đặtCookieXsrfToken() {
        var result = mvc.get().uri("/api/auth/csrf").exchange();

        assertThat(result).hasStatus(HttpStatus.NO_CONTENT);
        assertThat(result.getResponse().getCookie("XSRF-TOKEN")).isNotNull();
    }
}
