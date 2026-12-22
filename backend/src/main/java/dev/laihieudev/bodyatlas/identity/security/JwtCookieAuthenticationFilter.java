package dev.laihieudev.bodyatlas.identity.security;

import dev.laihieudev.bodyatlas.identity.AuthenticatedUser;
import dev.laihieudev.bodyatlas.identity.auth.AuthCookies;
import dev.laihieudev.bodyatlas.identity.auth.TokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Chạy một lần cho mỗi request: có cookie phiên hợp lệ → đánh dấu request là "đã đăng nhập".
 *
 * <pre>
 * request ─► có cookie bodyatlas_session?
 *              ├─ không ─────────────────► đi tiếp như khách (anonymous)
 *              └─ có ─► chữ ký + hạn dùng đúng?
 *                         ├─ đúng ─► SecurityContext = AuthenticatedUser(id, roles) ─► đi tiếp
 *                         └─ sai ──► xoá cookie hỏng, đi tiếp như khách (KHÔNG trả 401)
 * </pre>
 *
 * <p>Vì sao token hỏng không trả 401 ngay? Trang công khai (xem bài học) vẫn phải xem được dù cookie cũ đã hết hạn
 * hoặc server đổi khoá. Endpoint nào bắt buộc đăng nhập thì quy tắc trong {@link SecurityConfig} sẽ trả 401.
 *
 * <p>Không đăng ký class này là @Component: nếu là bean, Spring Boot tự gắn nó thêm một lần nữa vào servlet
 * container → chạy hai lần. Nó được tạo trong SecurityConfig và chỉ gắn vào chuỗi filter của Spring Security.
 */
class JwtCookieAuthenticationFilter extends OncePerRequestFilter {

    private final TokenService tokens;
    private final AuthCookies cookies;

    JwtCookieAuthenticationFilter(TokenService tokens, AuthCookies cookies) {
        this.tokens = tokens;
        this.cookies = cookies;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Optional<String> token = cookies.read(request);
        if (token.isPresent()) {
            Optional<AuthenticatedUser> user = tokens.verify(token.get());
            if (user.isPresent()) {
                List<SimpleGrantedAuthority> authorities = user.get().roles().stream()
                        .map(role -> new SimpleGrantedAuthority("ROLE_" + role))
                        .toList();
                var authentication = UsernamePasswordAuthenticationToken.authenticated(user.get(), null, authorities);
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } else {
                response.addHeader(HttpHeaders.SET_COOKIE, cookies.cleared().toString());
            }
        }
        chain.doFilter(request, response);
    }
}
