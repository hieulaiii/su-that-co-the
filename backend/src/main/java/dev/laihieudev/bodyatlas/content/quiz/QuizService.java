package dev.laihieudev.bodyatlas.content.quiz;

import dev.laihieudev.bodyatlas.content.LessonDirectory;
import dev.laihieudev.bodyatlas.content.QuizGraded;
import dev.laihieudev.bodyatlas.content.query.ContentQueries;
import dev.laihieudev.bodyatlas.content.query.LessonNotFoundException;
import java.time.Clock;
import org.jspecify.annotations.Nullable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Điều phối: lấy đáp án từ DB → giao cho {@link QuizGrader} chấm → nếu người dùng đã đăng nhập thì
 * phát sự kiện {@link QuizGraded}.
 *
 * <p>Vì sao phát sự kiện thay vì gọi thẳng service lưu tiến độ? Nếu gọi thẳng, content phải phụ thuộc
 * module learning, trong khi learning lại cần content (để tra bài) → vòng phụ thuộc. Sự kiện đảo chiều
 * mũi tên: learning phụ thuộc content, content không biết learning tồn tại.
 *
 * <p>{@code @Transactional}: sự kiện chỉ được giao cho bên nghe SAU KHI transaction này commit
 * ({@code @TransactionalEventListener}). Không có transaction thì bên nghe kiểu đó không bao giờ chạy.
 */
@Service
public class QuizService {

    private final ContentQueries queries;
    private final LessonDirectory lessons;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    public QuizService(ContentQueries queries, LessonDirectory lessons, ApplicationEventPublisher events, Clock clock) {
        this.queries = queries;
        this.lessons = lessons;
        this.events = events;
        this.clock = clock;
    }

    /** @param userId id người nộp nếu đã đăng nhập; {@code null} với khách (chấm như cũ, không lưu gì). */
    @Transactional(readOnly = true)
    public QuizResult check(String slug, QuizSubmission submission, @Nullable Long userId) {
        var key = queries.publishedQuizKey(slug).orElseThrow(() -> new LessonNotFoundException(slug));
        QuizResult result = QuizGrader.grade(key, submission);
        if (userId != null) {
            lessons.findPublished(slug)
                    .ifPresent(lesson -> events.publishEvent(new QuizGraded(
                            userId, lesson.id(), key.versionId(), result.score(), result.total(), clock.instant())));
        }
        return result;
    }
}
