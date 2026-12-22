package dev.laihieudev.bodyatlas.identity.web;

import dev.laihieudev.bodyatlas.identity.AuthenticatedUser;
import dev.laihieudev.bodyatlas.identity.auth.AuthService;
import dev.laihieudev.bodyatlas.identity.auth.InvalidCredentialsException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * GET /api/me — "tôi là ai?". Frontend gọi khi mở trang để biết đã đăng nhập chưa (401 = chưa).
 * Đọc lại từ DB (không tin hẳn vào JWT) để tên hiển thị và vai trò luôn mới nhất.
 */
@RestController
class MeController {

    private final AuthService auth;

    MeController(AuthService auth) {
        this.auth = auth;
    }

    @GetMapping("/api/me")
    MeView me(@AuthenticationPrincipal AuthenticatedUser user) {
        return auth.findById(user.id()).map(MeView::of).orElseThrow(InvalidCredentialsException::new);
    }
}
