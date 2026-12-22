package dev.laihieudev.bodyatlas.identity.security;

import dev.laihieudev.bodyatlas.identity.auth.AuthCookies;
import dev.laihieudev.bodyatlas.identity.auth.TokenService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;

/**
 * Toàn bộ quy tắc bảo mật ở MỘT chỗ — đọc file này là biết endpoint nào ai được gọi.
 *
 * <p>Mặc định "đóng": {@code anyRequest().denyAll()} → endpoint mới thêm mà quên khai báo sẽ bị chặn (403),
 * thay vì vô tình mở cho cả thế giới.
 */
@Configuration(proxyBeanMethods = false)
class SecurityConfig {

    @Bean
    SecurityFilterChain apiSecurity(HttpSecurity http, TokenService tokens, AuthCookies cookies) throws Exception {
        var problemHandlers = new ProblemDetailAuthHandlers();

        http
                // Không dùng HttpSession: trạng thái đăng nhập nằm trong JWT ở cookie → server khởi động lại
                // (Render ngủ/thức) người dùng vẫn còn đăng nhập.
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // CSRF cho SPA (Spring Security 7): server đặt cookie XSRF-TOKEN (JS đọc được),
                // Angular HttpClient tự gửi lại qua header X-XSRF-TOKEN cho mọi POST/PUT/DELETE.
                // Trang web khác không đọc được cookie của mình → không giả mạo được header.
                .csrf(csrf -> csrf.spa())
                .cors(Customizer.withDefaults())
                .httpBasic(basic -> basic.disable())
                .formLogin(form -> form.disable())
                .logout(logout -> logout.disable())
                .requestCache(cache -> cache.disable())
                .addFilterBefore(
                        new JwtCookieAuthenticationFilter(tokens, cookies), AnonymousAuthenticationFilter.class)
                .authorizeHttpRequests(auth -> auth
                        // Hạ tầng
                        .requestMatchers("/actuator/health/**", "/actuator/info", "/error")
                        .permitAll()
                        // Nội dung công khai (module content)
                        .requestMatchers(HttpMethod.GET, "/api/catalog", "/api/questions", "/api/questions/**")
                        .permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/questions/*/quiz/check")
                        .permitAll()
                        // Tài khoản
                        .requestMatchers("/api/auth/**")
                        .permitAll()
                        .requestMatchers("/api/me", "/api/me/**")
                        .authenticated()
                        // Khu quản trị (M4)
                        .requestMatchers("/api/admin/**")
                        .hasAnyRole("EDITOR", "REVIEWER", "ADMIN")
                        .anyRequest()
                        .denyAll())
                .exceptionHandling(
                        e -> e.authenticationEntryPoint(problemHandlers).accessDeniedHandler(problemHandlers));

        return http.build();
    }

    /**
     * "{bcrypt}$2a$10$..." — DelegatingPasswordEncoder lưu tên thuật toán trong chuỗi băm,
     * nên sau này đổi sang argon2 thì mật khẩu cũ vẫn kiểm được.
     */
    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    /**
     * Ta không dùng cơ chế đăng nhập có sẵn của Spring (form login / HTTP Basic) mà tự xác thực ở AuthService.
     * Khai báo bean rỗng này để Spring Boot KHÔNG tự tạo user "user" + mật khẩu ngẫu nhiên in ra log
     * ("Using generated security password..."): vô dụng với ta và gây hiểu nhầm là có tài khoản mặc định.
     */
    @Bean
    UserDetailsService noBuiltInUsers() {
        return username -> {
            throw new UsernameNotFoundException("Không dùng UserDetailsService; xác thực ở AuthService");
        };
    }
}
