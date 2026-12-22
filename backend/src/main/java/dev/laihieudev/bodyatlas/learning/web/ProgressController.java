package dev.laihieudev.bodyatlas.learning.web;

import dev.laihieudev.bodyatlas.identity.AuthenticatedUser;
import dev.laihieudev.bodyatlas.learning.progress.LearningProgressService;
import dev.laihieudev.bodyatlas.learning.progress.ProgressOverview;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Tiến độ của CHÍNH người đang đăng nhập. Không có tham số userId trên URL: id lấy từ cookie phiên,
 * nên không ai đọc/ghi được tiến độ của người khác bằng cách đổi số trên URL.
 * Bảo vệ đăng nhập nằm ở SecurityConfig (/api/me/** → authenticated).
 */
@RestController
@RequestMapping("/api/me/progress")
class ProgressController {

    private static final String SLUG = "^[a-z0-9]+(-[a-z0-9]+)*$";

    private final LearningProgressService progress;

    ProgressController(LearningProgressService progress) {
        this.progress = progress;
    }

    /** GET /api/me/progress */
    @GetMapping
    ProgressOverview overview(@AuthenticationPrincipal AuthenticatedUser user) {
        return progress.overview(user.id());
    }

    /**
     * PUT /api/me/progress/{slug} — "tôi vừa đọc bài này". PUT vì gọi lặp lại cho cùng kết quả (idempotent),
     * khác POST là mỗi lần gọi tạo thêm một thứ mới.
     */
    @PutMapping("/{slug}")
    ResponseEntity<Void> markRead(
            @AuthenticationPrincipal AuthenticatedUser user, @PathVariable @Pattern(regexp = SLUG) String slug) {
        progress.markRead(user.id(), slug);
        return ResponseEntity.noContent().build();
    }
}
