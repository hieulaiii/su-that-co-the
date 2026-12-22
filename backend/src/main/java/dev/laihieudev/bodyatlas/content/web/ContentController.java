package dev.laihieudev.bodyatlas.content.web;

import dev.laihieudev.bodyatlas.content.query.CatalogView;
import dev.laihieudev.bodyatlas.content.query.ContentQueries;
import dev.laihieudev.bodyatlas.content.query.LessonView;
import dev.laihieudev.bodyatlas.content.query.QuestionFilter;
import dev.laihieudev.bodyatlas.content.query.QuestionSummary;
import dev.laihieudev.bodyatlas.content.quiz.QuizResult;
import dev.laihieudev.bodyatlas.content.quiz.QuizService;
import dev.laihieudev.bodyatlas.content.quiz.QuizSubmission;
import dev.laihieudev.bodyatlas.identity.AuthenticatedUser;
import dev.laihieudev.bodyatlas.shared.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import java.time.Duration;
import org.jspecify.annotations.Nullable;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * API công khai của nội dung (không cần đăng nhập).
 *
 * <p>Controller "mỏng": chỉ nhận tham số, kiểm tra hình dạng (Bean Validation), gọi service, đặt header HTTP.
 * Không có SQL, không có quy tắc nghiệp vụ ở đây.
 *
 * <p>Các ràng buộc như {@code @Max(100)} trên tham số được Spring kiểm tra tự động (method validation);
 * vi phạm → 400 kèm ProblemDetail liệt kê lỗi, không cần tự viết if/else.
 */
@RestController
@RequestMapping("/api")
class ContentController {

    /** Nội dung công khai ít đổi → cho trình duyệt cache ngắn, giảm số lần đánh thức server gói Free. */
    private static final CacheControl PUBLIC_CONTENT =
            CacheControl.maxAge(Duration.ofMinutes(5)).cachePublic();

    private static final String SLUG = "^[a-z0-9]+(-[a-z0-9]+)*$";

    private final ContentQueries queries;
    private final QuizService quizService;

    ContentController(ContentQueries queries, QuizService quizService) {
        this.queries = queries;
        this.quizService = quizService;
    }

    /** GET /api/catalog — hệ cơ quan (kèm số câu hỏi) và tình huống đời sống. */
    @GetMapping("/catalog")
    ResponseEntity<CatalogView> catalog() {
        return ResponseEntity.ok().cacheControl(PUBLIC_CONTENT).body(queries.catalog());
    }

    /** GET /api/questions?system=mat&context=an-uong&page=0&size=20 */
    @GetMapping("/questions")
    ResponseEntity<PageResponse<QuestionSummary>> questions(
            @RequestParam(required = false) @Nullable @Pattern(regexp = SLUG) String system,
            @RequestParam(required = false) @Nullable @Pattern(regexp = SLUG) String context,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        var result = queries.questions(new QuestionFilter(system, context), page, size);
        return ResponseEntity.ok().cacheControl(PUBLIC_CONTENT).body(result);
    }

    /** GET /api/questions/vi-sao-bi-can-thi — phiên bản đang xuất bản; 404 nếu chưa có. */
    @GetMapping("/questions/{slug}")
    ResponseEntity<LessonView> lesson(@PathVariable @Pattern(regexp = SLUG) String slug) {
        return ResponseEntity.ok().cacheControl(PUBLIC_CONTENT).body(queries.publishedLesson(slug));
    }

    /**
     * POST /api/questions/{slug}/quiz/check — chấm điểm phía server, trả đáp án và giải thích.
     * Không cache (mỗi bài nộp khác nhau). Người đã đăng nhập: kết quả được lưu vào tiến độ (module learning).
     */
    @PostMapping("/questions/{slug}/quiz/check")
    QuizResult checkQuiz(
            @PathVariable @Pattern(regexp = SLUG) String slug,
            @Valid @RequestBody QuizSubmission submission,
            @AuthenticationPrincipal @Nullable AuthenticatedUser user) {
        // Khách: principal là chuỗi "anonymousUser", không khớp kiểu AuthenticatedUser → Spring truyền null
        return quizService.check(slug, submission, user == null ? null : user.id());
    }
}
