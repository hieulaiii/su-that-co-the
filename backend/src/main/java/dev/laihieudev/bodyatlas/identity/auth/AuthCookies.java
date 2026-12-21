package dev.laihieudev.bodyatlas.identity.auth;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import java.util.Arrays;
import java.util.Optional;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

/**
 * Cookie chứa phiên đăng nhập. Ba cờ quan trọng:
 *
 * <ul>
 *   <li><b>HttpOnly</b>: JavaScript không đọc được → lỗi XSS không lấy trộm được token.
 *   <li><b>Secure</b>: chỉ gửi qua HTTPS.
 *   <li><b>SameSite=Lax</b>: trình duyệt không gửi cookie trong request POST/PUT/DELETE xuất phát từ trang web khác
 *       → giảm rủi ro CSRF (thêm một lớp nữa là token CSRF, xem SecurityConfig).
 * </ul>
 *
 * <p>Path=/api: cookie chỉ đi kèm request API, không gửi kèm khi tải ảnh, JS, CSS.
 */
@Component
public class AuthCookies {

    public static final String NAME = "bodyatlas_session";
    private static final String PATH = "/api";

    private final AuthProperties properties;

    public AuthCookies(AuthProperties properties) {
        this.properties = properties;
    }

    public ResponseCookie session(String token) {
        return build(token, properties.tokenTtl());
    }

    /** Cookie rỗng, hết hạn ngay → trình duyệt xoá cookie (dùng khi đăng xuất hoặc token hỏng). */
    public ResponseCookie cleared() {
        return build("", Duration.ZERO);
    }

    public Optional<String> read(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return Optional.empty();
        }
        return Arrays.stream(cookies)
                .filter(c -> NAME.equals(c.getName()) && !c.getValue().isBlank())
                .map(Cookie::getValue)
                .findFirst();
    }

    private ResponseCookie build(String value, Duration maxAge) {
        return ResponseCookie.from(NAME, value)
                .httpOnly(true)
                .secure(properties.cookieSecure())
                .sameSite("Lax")
                .path(PATH)
                .maxAge(maxAge)
                .build();
    }
}
