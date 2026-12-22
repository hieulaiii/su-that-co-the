package dev.laihieudev.bodyatlas.identity.web;

import dev.laihieudev.bodyatlas.identity.auth.AuthCookies;
import dev.laihieudev.bodyatlas.identity.auth.AuthService;
import dev.laihieudev.bodyatlas.identity.auth.TokenService;
import dev.laihieudev.bodyatlas.identity.user.AppUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Đăng ký / đăng nhập / đăng xuất. Đăng nhập thành công = server đặt cookie httpOnly chứa JWT;
 * frontend không bao giờ cầm token (JS không đọc được), trình duyệt tự gửi cookie kèm request /api.
 */
@RestController
@RequestMapping("/api/auth")
class AuthController {

    private final AuthService auth;
    private final TokenService tokens;
    private final AuthCookies cookies;

    AuthController(AuthService auth, TokenService tokens, AuthCookies cookies) {
        this.auth = auth;
        this.tokens = tokens;
        this.cookies = cookies;
    }

    /**
     * GET /api/auth/csrf — frontend gọi một lần khi mở trang. Việc đọc token khiến Spring đặt cookie XSRF-TOKEN,
     * để các POST sau (đăng nhập, nộp quiz) có token CSRF gửi kèm.
     */
    @GetMapping("/csrf")
    ResponseEntity<Void> csrf(CsrfToken token) {
        token.getToken(); // "chạm" vào token để Spring sinh và ghi cookie (token được tạo trễ cho tới lúc cần)
        return ResponseEntity.noContent().build();
    }

    /** POST /api/auth/register — tạo tài khoản rồi đăng nhập luôn. */
    @PostMapping("/register")
    ResponseEntity<MeView> register(@Valid @RequestBody RegisterRequest request) {
        AppUser user = auth.register(request.email(), request.password(), request.displayName());
        return withSession(ResponseEntity.status(HttpStatus.CREATED), user);
    }

    /** POST /api/auth/login */
    @PostMapping("/login")
    ResponseEntity<MeView> login(@Valid @RequestBody LoginRequest request) {
        AppUser user = auth.authenticate(request.email(), request.password());
        return withSession(ResponseEntity.ok(), user);
    }

    /** POST /api/auth/logout — xoá cookie. (JWT không thu hồi được; cookie mất thì trình duyệt không còn token.) */
    @PostMapping("/logout")
    ResponseEntity<Void> logout() {
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookies.cleared().toString())
                .build();
    }

    private ResponseEntity<MeView> withSession(ResponseEntity.BodyBuilder response, AppUser user) {
        return response.header(
                        HttpHeaders.SET_COOKIE,
                        cookies.session(tokens.issue(user)).toString())
                .body(MeView.of(user));
    }
}
